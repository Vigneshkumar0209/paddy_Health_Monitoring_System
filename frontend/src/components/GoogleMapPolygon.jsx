import { MapContainer, TileLayer, Polygon, CircleMarker, useMapEvents } from "react-leaflet";
import { useState } from "react";
import "leaflet/dist/leaflet.css";

// 📍 Click handler
function MapEvents({ points, setPoints }) {
  useMapEvents({
    click(e) {
      if (points.length >= 4) return; // limit 4 points

      const newPoint = [e.latlng.lat, e.latlng.lng];
      setPoints([...points, newPoint]);
    },
  });
  return null;
}

function MapSelector({ setCoords }) {
  const [points, setPoints] = useState([]);

  const handleReset = () => {
    setPoints([]);
    setCoords([]);
  };

  // update parent coords
  const updateCoords = (pts) => {
    setCoords(pts.map(p => ({ lat: p[0], lng: p[1] })));
  };

  return (
    <div>
      <MapContainer
        center={[11.4388, 79.7211]}
        zoom={16}
        style={{ height: "400px", width: "100%" }}
      >
        {/* 🌍 Satellite Image */}
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        />

        {/* 🏷️ Labels */}
        <TileLayer
          url="https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
        />

        <MapEvents
          points={points}
          setPoints={(pts) => {
            setPoints(pts);
            updateCoords(pts);
          }}
        />

        {/* 📍 Points */}
        {points.map((pt, i) => (
          <CircleMarker key={i} center={pt} radius={6} pathOptions={{ color: "red" }} />
        ))}

        {/* 🟩 Polygon (only after 4 points) */}
        {points.length === 4 && (
          <Polygon positions={points} pathOptions={{ color: "#10b981" }} />
        )}
      </MapContainer>

      {/* UI */}
      <div style={{ marginTop: "10px" }}>
        <p>Click exactly 4 points to mark your land boundary</p>
        <p>Points selected: {points.length}/4</p>

        <button onClick={handleReset}>Reset</button>
      </div>
    </div>
  );
}

export default MapSelector;