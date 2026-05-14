import tensorflow as tf

# =========================
# CUSTOM LAYERS
# =========================

class PatchEmbedding(tf.keras.layers.Layer):
    def __init__(self, embed_dim=64, patch_size=4, **kwargs):
        super().__init__(**kwargs)
        self.embed_dim = embed_dim
        self.patch_size = patch_size
        self.proj = tf.keras.layers.Conv2D(embed_dim, patch_size, patch_size)
        self.norm = tf.keras.layers.LayerNormalization()

    def call(self, x):
        x = self.proj(x)
        B = tf.shape(x)[0]
        H = tf.shape(x)[1]
        W = tf.shape(x)[2]
        C = tf.shape(x)[3]
        x = tf.reshape(x, [B, H * W, C])
        return self.norm(x), H, W


class MLP(tf.keras.layers.Layer):
    def __init__(self, hidden_dim, out_dim, dropout=0.2, **kwargs):
        super().__init__(**kwargs)
        self.fc1 = tf.keras.layers.Dense(hidden_dim, activation="gelu")
        self.fc2 = tf.keras.layers.Dense(out_dim)
        self.drop = tf.keras.layers.Dropout(dropout)

    def call(self, x, training=False):
        x = self.fc1(x)
        x = self.drop(x, training=training)
        return self.fc2(x)


class SwinBlock(tf.keras.layers.Layer):
    def __init__(self, embed_dim, num_heads=4, mlp_ratio=4.0, dropout=0.2, **kwargs):
        super().__init__(**kwargs)
        self.norm1 = tf.keras.layers.LayerNormalization()
        self.attn = tf.keras.layers.MultiHeadAttention(
            num_heads=num_heads,
            key_dim=embed_dim // num_heads
        )
        self.norm2 = tf.keras.layers.LayerNormalization()
        self.mlp = MLP(int(embed_dim * mlp_ratio), embed_dim, dropout)

    def call(self, x, training=False):
        h = self.norm1(x)
        x = x + self.attn(h, h)
        x = x + self.mlp(self.norm2(x), training=training)
        return x


class PatchMerging(tf.keras.layers.Layer):
    def __init__(self, out_dim, **kwargs):
        super().__init__(**kwargs)
        self.proj = tf.keras.layers.Dense(out_dim)
        self.norm = tf.keras.layers.LayerNormalization()

    def call(self, x, H, W):
        B = tf.shape(x)[0]
        C = tf.shape(x)[-1]

        x = tf.reshape(x, [B, H, W, C])
        x = x[:, :H - H % 2, :W - W % 2, :]

        x0 = x[:, 0::2, 0::2, :]
        x1 = x[:, 1::2, 0::2, :]
        x2 = x[:, 0::2, 1::2, :]
        x3 = x[:, 1::2, 1::2, :]

        x = tf.concat([x0, x1, x2, x3], axis=-1)

        H, W = H // 2, W // 2
        x = tf.reshape(x, [B, H * W, C * 4])

        return self.proj(self.norm(x)), H, W


# =========================
# MODEL BUILDER
# =========================
def build_model():
    inputs = tf.keras.Input(shape=(32, 32, 2))

    x, H, W = PatchEmbedding(64, 4)(inputs)

    x = SwinBlock(64)(x)
    x = SwinBlock(64)(x)

    x, H, W = PatchMerging(128)(x, H, W)

    x = SwinBlock(128)(x)
    x = SwinBlock(128)(x)

    x = tf.keras.layers.GlobalAveragePooling1D()(x)

    x = tf.keras.layers.Dense(128, activation="relu")(x)
    x = tf.keras.layers.Dropout(0.3)(x)

    outputs = tf.keras.layers.Dense(3, activation="softmax")(x)

    return tf.keras.Model(inputs, outputs)