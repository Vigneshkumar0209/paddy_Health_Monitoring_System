import { useState } from "react";
import GoogleMapPolygon from "../components/GoogleMapPolygon";

function History() {
  const [coords, setCoords] = useState(null);
  const [dates, setDates] = useState({
    start: "",
    end: "",
  });

  const handleAnalyze = () => {
    console.log("Coordinates:", coords);
    console.log("Dates:", dates);

    // next step → send to backend
  };

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h2>📊 History Analysis</h2>

      <label>Start Date:</label>
      <input
        type="date"
        onChange={(e) => setDates({ ...dates, start: e.target.value })}
      />

      <br /><br />

      <label>End Date:</label>
      <input
        type="date"
        onChange={(e) => setDates({ ...dates, end: e.target.value })}
      />

      <br /><br />

     <GoogleMapPolygon setCoords={setCoords} />

      <br />

      <button onClick={handleAnalyze}>Analyze Region</button>
    </div>
  );
}

export default History;