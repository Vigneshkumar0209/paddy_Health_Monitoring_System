import React, { useState } from "react";
import {
  MapContainer,
  TileLayer,
  Polygon,
  CircleMarker,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";

function MapEvents({ points, setPoints }) {
  useMapEvents({
    click(e) {
      // Only allow up to 4 points to form the polygon
      if (points.length >= 4) return;
      setPoints([...points, [e.latlng.lat, e.latlng.lng]]);
    },
  });
  return null;
}

function Dashboard() {
  // 1. Set the default coordinates so the polygon shows up automatically
  const defaultPoints = [
    [11.4386944, 79.7209167],
    [11.4391111, 79.7210556],
    [11.4389444, 79.7215000],
    [11.4385278, 79.7213889]
  ];
  
  const [points, setPoints] = useState(defaultPoints);
  const [dates, setDates] = useState({
    start: "2025-09-21", // Optional: Added your default start date too
    end: "2026-02-20",   // Optional: Added your default end date
  });

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAnalyze = async () => {
    if (points.length !== 4) {
      alert("Select field boundary (4 points)");
      return;
    }

    setLoading(true);

    const endDateFinal =
      dates.end && dates.end.length > 0
        ? dates.end
        : new Date().toISOString().split("T")[0];

    // Leaflet uses [lat, lng], but Earth Engine needs [lng, lat]
    const coords = points.map((p) => [p[1], p[0]]);
    // Close the polygon by repeating the first point at the end
    coords.push(coords[0]);

    try {
      // 2. Updated endpoint to match your Flask app
      const res = await fetch("http://localhost:5000/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coordinates: coords,
          start_date: dates.start, // 3. Updated key to match Flask
          end_date: endDateFinal,  // 3. Updated key to match Flask
        }),
      });

      const data = await res.json();
      console.log(data);

      if (data && data.status === "success") {
        navigate("/results", { state: data });
      } else {
        alert(data?.message || data?.error || "Analysis failed. No valid data returned.");
      }

    } catch (err) {
      console.error(err);
      alert("Backend error: Make sure Flask is running!");
    }

    setLoading(false);
  };

  return (
    <div className="dashboard-container">

      <div className="sidebar">
        <h2>🌾 Smart Crop Monitor</h2>

        <label>Start Date</label>
        <input
          type="date"
          value={dates.start}
          onChange={(e) =>
            setDates({ ...dates, start: e.target.value })
          }
        />

        <label>End Date (optional)</label>
        <input
          type="date"
          value={dates.end}
          onChange={(e) =>
            setDates({ ...dates, end: e.target.value })
          }
        />

        {/* Clear button allows user to draw new coordinates */}
        <button onClick={() => setPoints([])} className="clear-btn">
          Reset Field
        </button>

        <button
          onClick={handleAnalyze}
          className="analyze-btn"
          disabled={points.length !== 4 || loading}
        >
          {loading ? "Analyzing..." : "Analyze Crop"}
        </button>

        <p>Points selected: {points.length}/4</p>
      </div>

      <div className="map-container">
        <MapContainer
          center={[11.4388, 79.7211]}
          zoom={18} // Zoomed in closer for better field view
          style={{ height: "100%", width: "100%" }}
        >
          {/* Satellite view base map */}
          <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />

          <MapEvents points={points} setPoints={setPoints} />

          {points.map((p, i) => (
            <CircleMarker key={i} center={p} radius={6} color="red" />
          ))}

          {points.length === 4 && <Polygon positions={points} color="red" />}
        </MapContainer>
      </div>

    </div>
  );
}

export default Dashboard;