from flask import Flask, request, jsonify
from flask_cors import CORS 
import ee
import os
import io
import base64
import requests
import numpy as np
import pandas as pd
import tensorflow as tf
from collections import Counter
from PIL import Image
import concurrent.futures

from weather import get_historical_weather

# =========================================================
# 1. Flask & Earth Engine Setup
# =========================================================
app = Flask(__name__)
CORS(app)

try:
    ee.Initialize(project="crop-health-monitoring-487813")
    print("✅ Earth Engine initialized")
except Exception as e:
    print(f"❌ Earth Engine initialization failed: {e}")

# =========================================================
# 2. Swin Transformer Custom Layers
# =========================================================
PATCH = 32
STRIDE = 32
CLASS_NAMES = ["Unhealthy", "Moderate", "Healthy"]

@tf.keras.utils.register_keras_serializable()
class PatchEmbedding(tf.keras.layers.Layer):
    def __init__(self, embed_dim=64, patch_size=4, **kwargs):
        super().__init__(**kwargs)
        self.embed_dim = embed_dim
        self.patch_size = patch_size
        self.proj = tf.keras.layers.Conv2D(filters=embed_dim, kernel_size=patch_size, strides=patch_size, padding="valid")
        self.norm = tf.keras.layers.LayerNormalization()
    def call(self, x):
        x = self.proj(x)
        B, H, W, C = tf.shape(x)[0], tf.shape(x)[1], tf.shape(x)[2], tf.shape(x)[3]
        x = tf.reshape(x, [B, H * W, C])
        x = self.norm(x)
        return x, H, W
    def get_config(self):
        config = super().get_config()
        config.update({"embed_dim": self.embed_dim, "patch_size": self.patch_size})
        return config

@tf.keras.utils.register_keras_serializable()
class MLP(tf.keras.layers.Layer):
    def __init__(self, hidden_dim, out_dim, dropout=0.2, **kwargs):
        super().__init__(**kwargs)
        self.fc1 = tf.keras.layers.Dense(hidden_dim, activation="gelu")
        self.drop1 = tf.keras.layers.Dropout(dropout)
        self.fc2 = tf.keras.layers.Dense(out_dim)
        self.drop2 = tf.keras.layers.Dropout(dropout)
    def call(self, x, training=False):
        return self.drop2(self.fc2(self.drop1(self.fc1(x), training=training)), training=training)

@tf.keras.utils.register_keras_serializable()
class SwinBlock(tf.keras.layers.Layer):
    def __init__(self, embed_dim, num_heads=4, mlp_ratio=4.0, dropout=0.2, **kwargs):
        super().__init__(**kwargs)
        self.norm1 = tf.keras.layers.LayerNormalization()
        self.attn = tf.keras.layers.MultiHeadAttention(num_heads=num_heads, key_dim=embed_dim // num_heads)
        self.norm2 = tf.keras.layers.LayerNormalization()
        self.mlp = MLP(int(embed_dim * mlp_ratio), embed_dim, dropout)
    def call(self, x, training=False):
        x = x + self.attn(self.norm1(x), self.norm1(x), training=training)
        x = x + self.mlp(self.norm2(x), training=training)
        return x

@tf.keras.utils.register_keras_serializable()
class PatchMerging(tf.keras.layers.Layer):
    def __init__(self, out_dim, **kwargs):
        super().__init__(**kwargs)
        self.reduction = tf.keras.layers.Dense(out_dim)
        self.norm = tf.keras.layers.LayerNormalization()
    def call(self, x, H, W):
        B, C = tf.shape(x)[0], tf.shape(x)[-1]
        x = tf.reshape(x, [B, H, W, C])
        x0 = x[:, 0::2, 0::2, :]
        x1 = x[:, 1::2, 0::2, :]
        x2 = x[:, 0::2, 1::2, :]
        x3 = x[:, 1::2, 1::2, :]
        x = tf.concat([x0, x1, x2, x3], axis=-1)
        x = self.norm(tf.reshape(x, [B, (H//2)*(W//2), 4*C]))
        return self.reduction(x), H//2, W//2

# =========================================================
# 3. Model Loading
# =========================================================
try:
    model = tf.keras.models.load_model("swin_transformer_final.keras")
    print("✅ Swin Transformer loaded")
except Exception as e:
    print(f"⚠️ Model load failed: {e}")

# =========================================================
# 4. Processing Helpers
# =========================================================
def classify_one_with_heatmap(x):
    if x.ndim != 3:
        return None, 0, 0, 0, 0, None

    H = (x.shape[0] // PATCH) * PATCH
    W = (x.shape[1] // PATCH) * PATCH
    x = x[:H, :W, :]

    patches, positions = [], []
    for r in range(0, H - PATCH + 1, STRIDE):
        for c in range(0, W - PATCH + 1, STRIDE):
            patches.append(x[r:r+PATCH, c:c+PATCH, :])
            positions.append((r, c))

    if not patches:
        return None, 0, 0, 0, 0, None

    preds = np.argmax(model.predict(np.stack(patches), verbose=0), axis=1)

    COLOR_MAP = {
        0: [239, 68,  68],   # red    - Unhealthy
        1: [245, 158, 11],   # orange - Moderate
        2: [16,  185, 129],  # green  - Healthy
    }

    heatmap = np.zeros((H, W, 3), dtype=np.uint8)
    for pred, (r, c) in zip(preds, positions):
        heatmap[r:r+PATCH, c:c+PATCH] = COLOR_MAP[pred]

    heatmap_img = Image.fromarray(heatmap).resize((256, 256), Image.NEAREST)
    buffer = io.BytesIO()
    heatmap_img.save(buffer, format="PNG")
    heatmap_b64 = "data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode()

    cnt = Counter(preds)
    total = len(preds)
    pct = {CLASS_NAMES[k]: (cnt[k] / total) * 100 for k in range(len(CLASS_NAMES))}

    return CLASS_NAMES[max(cnt, key=cnt.get)], pct["Unhealthy"], pct["Moderate"], pct["Healthy"], total, heatmap_b64

# =========================================================
# 5. API Route
# =========================================================
@app.route('/api/analyze', methods=['POST'])
def analyze_crop_health():
    try:
        req_data = request.json
        coords = req_data.get('coordinates')
        start_date = req_data.get('start_date', '2025-09-21')
        end_date = req_data.get('end_date', '2026-02-20')
        if not coords:
            return jsonify({"error": "No coordinates"}), 400

        roi = ee.Geometry.Polygon([coords])

        s2_col = (ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
                  .filterBounds(roi).filterDate(start_date, end_date)
                  .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", 70)))

        def process_img(img):
            scl = img.select("SCL")
            mask = scl.neq(3).And(scl.neq(8)).And(scl.neq(9))
            blue = img.select("B2")
            red  = img.select("B4")
            nir  = img.select("B8")
            ndvi = nir.subtract(red).divide(nir.add(red)).rename("NDVI")
            evi  = img.expression("2.5*((N-R)/(N+6*R-7.5*B+1))", {"N": nir, "R": red, "B": blue}).rename("EVI")
            return img.updateMask(mask).addBands([ndvi, evi]).clip(roi).copyProperties(img, ["system:time_start"])

        vi_col = s2_col.map(process_img).filter(ee.Filter.notNull(["system:time_start"]))
        count = vi_col.size().getInfo()
        if count == 0:
            return jsonify({"message": "No imagery"}), 404

        img_list = vi_col.toList(count)
        dates_array = vi_col.aggregate_array("system:time_start").getInfo()

        def fetch_worker(i):
            try:
                img = ee.Image(img_list.get(i))
                d_str = pd.to_datetime(dates_array[i], unit='ms').strftime('%Y-%m-%d')

                url_n = img.select("NDVI").getThumbURL({"region": roi, "dimensions": 256, "min": 0, "max": 1, "format": "png"})
                url_e = img.select("EVI").getThumbURL({"region": roi, "dimensions": 256, "min": 0, "max": 1, "format": "png"})

                bn = np.array(Image.open(io.BytesIO(requests.get(url_n).content)).convert("L")) / 255.0
                be = np.array(Image.open(io.BytesIO(requests.get(url_e).content)).convert("L")) / 255.0

                # ✅ 2 channels only — matches model input (None, 32, 32, 2)
                label, u, m, h, total, heatmap_b64 = classify_one_with_heatmap(
                    np.stack([bn, be], axis=-1)
                )

                print(f"[{d_str}] NDVI mean: {bn.mean():.3f}, std: {bn.std():.3f} | Label: {label} | H:{h:.1f} M:{m:.1f} U:{u:.1f}")

                return [d_str, label, u, m, h, total, heatmap_b64] if label else None
            except Exception as e:
                print(f"fetch_worker error at index {i}: {e}")
                return None

        with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
            rows = [r for r in list(ex.map(fetch_worker, range(count))) if r]

        # Weather Integration
        center_lat = np.mean([p[1] for p in coords])
        center_lon = np.mean([p[0] for p in coords])
        weather = get_historical_weather(center_lat, center_lon, start_date, end_date)

        df_w = pd.DataFrame([
            {"date": d, "rainfall_mm": w["rain"], "max_temp_c": w["temp"],
             "wind_speed_kmh": w["wind"], "humidity": w.get("hum", 0)}
            for d, w in weather.items()
        ])
        df_w["date"] = pd.to_datetime(df_w["date"])

        df_s = pd.DataFrame(rows, columns=["date", "final_label", "unhealthy_pct", "moderate_pct", "healthy_pct", "total_patches", "image_url"])
        df_s["date"] = pd.to_datetime(df_s["date"])

        df = pd.merge(df_w, df_s, on="date", how="left").sort_values("date").reset_index(drop=True)

        # Alert Logic
        alts, last_u = [], None
        for i, row in df.iterrows():
            u = row["unhealthy_pct"]
            if pd.notna(u):
                msg = "Normal"
                if last_u is not None and (u - last_u) >= 10:
                    msg = "Early Stress Alert"
                if u >= 40:
                    msg = "High Risk Alert"
                alts.append(msg)
                last_u = u
            else:
                alts.append("No Satellite Pass")

        df["alert"] = alts
        df["date"] = df["date"].dt.strftime('%Y-%m-%d')
        return jsonify({"status": "success", "trends": df.replace({np.nan: None}).to_dict(orient="records")}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)