import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  ComposedChart, Line, Bar, XAxis, YAxis, Tooltip as LineTooltip, 
  CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, Tooltip as PieTooltip,
  BarChart, Legend
} from "recharts";
import { 
  Droplets, ThermometerSun, Wind, CloudRain, 
  Satellite, CheckCircle, Info, Calendar,
  Lightbulb, Sparkles, ChevronDown, ChevronUp, Download
} from "lucide-react";

import "./Results.css";

// Import your localized human-readable rules
import { ADVISORY_RULES } from "./agriRules";

function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const data = location.state;

  const trends = data?.trends || data?.timeline || [];
  
  const [activeTab, setActiveTab] = useState("daily");
  const [trendView, setTrendView] = useState("crop"); 
  const [selectedIndex, setSelectedIndex] = useState(trends.length > 0 ? trends.length - 1 : 0);
  const [showAdvisory, setShowAdvisory] = useState(false);

  if (!data || trends.length === 0) {
    return (
      <div className="empty-state">
        <h2>No Results Found</h2>
        <button onClick={() => navigate("/")}>⬅ Go Back to Map</button>
      </div>
    );
  }

  const selectedDay = trends[selectedIndex];
  const hasSatelliteData = selectedDay.final_label !== null && selectedDay.alert !== "No Satellite Pass";
  const COLORS = ["#10b981", "#f59e0b", "#ef4444"];

  // --- PDF EXPORT LOGIC ---
  const downloadPDF = () => {
  const doc = new jsPDF();
  
  // 1. Add Title
  doc.setFontSize(20);
  doc.text("Field Intelligence Report", 14, 22);
  
  // 2. Add Meta Data
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Analysis Date: ${selectedDay.date}`, 14, 30);
  doc.text(`Location: Delta Region, Tamil Nadu`, 14, 35);

  // 3. Generate the First Table (Weather)
  // FIX: Use autoTable(doc, {...}) instead of doc.autoTable({...})
  autoTable(doc, {
    startY: 45,
    head: [['Weather Metric', 'Value']],
    body: [
      ['Temperature', `${selectedDay.max_temp_c}°C`],
      ['Humidity', `${selectedDay.humidity}%`],
      ['Rainfall', `${selectedDay.rainfall_mm} mm`],
      ['Wind Speed', `${selectedDay.wind_speed_kmh} km/h`],
    ],
    headStyles: { fillColor: [37, 99, 235] }
  });

  // 4. Generate the Second Table (Health Status)
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 10, // Use the Y position of the last table
    head: [['Crop Health Category', 'Percentage']],
    body: [
      ['Healthy', `${Number(selectedDay.healthy_pct).toFixed(1)}%`],
      ['Moderate', `${Number(selectedDay.moderate_pct).toFixed(1)}%`],
      ['Unhealthy', `${Number(selectedDay.unhealthy_pct).toFixed(1)}%`],
    ],
    headStyles: { fillColor: [16, 185, 129] }
  });

  // 5. Final Download
  doc.save(`Paddy_Report_${selectedDay.date}.pdf`);
};

  // --- DATA FORMATTING FOR TRENDS (Fixed scattered dots) ---
  const lineChartData = trends.map((item) => ({
    date: item.date,
    // Converting to Number ensures Recharts can calculate the lines correctly
    Healthy: item.healthy_pct !== null ? Number(item.healthy_pct) : null,
    Moderate: item.moderate_pct !== null ? Number(item.moderate_pct) : null,
    Unhealthy: item.unhealthy_pct !== null ? Number(item.unhealthy_pct) : null,
    Rainfall: Number(item.rainfall_mm || 0),
  }));

  // --- RULE ENGINE LOGIC (Gap-Filling) ---
  const generateRecommendations = (allTrends, currentIndex) => {
    const today = allTrends[currentIndex];
    let lastKnownSatDay = null;
    for (let i = currentIndex; i >= 0; i--) {
      if (allTrends[i].final_label && allTrends[i].final_label !== "No Satellite Pass") {
        lastKnownSatDay = allTrends[i];
        break;
      }
    }
    const combinedData = {
      ...today, 
      healthy_pct: lastKnownSatDay ? Number(lastKnownSatDay.healthy_pct) : 0,
      moderate_pct: lastKnownSatDay ? Number(lastKnownSatDay.moderate_pct) : 0,
      unhealthy_pct: lastKnownSatDay ? Number(lastKnownSatDay.unhealthy_pct) : 0,
    };
    return ADVISORY_RULES.filter(rule => rule.condition(combinedData));
  };

  const recommendations = generateRecommendations(trends, selectedIndex);

  const pieData = hasSatelliteData ? [
    { name: "Healthy", value: Number(selectedDay.healthy_pct || 0) },
    { name: "Moderate", value: Number(selectedDay.moderate_pct || 0) },
    { name: "Unhealthy", value: Number(selectedDay.unhealthy_pct || 0) },
  ] : [];

  const groupedByMonth = trends.reduce((acc, item, idx) => {
    const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date(item.date));
    if (!acc[monthName]) acc[monthName] = [];
    acc[monthName].push({ ...item, originalIndex: idx });
    return acc;
  }, {});

  return (
    <div className="results-container">
      <div className="header-nav">
        <button className="back-btn" onClick={() => navigate("/")}>⬅ Back</button>
        <div className="title-area">
          <h1>🌾 Crop Health Monitoring</h1>
          <p>Tamil Nadu Delta Region Paddy Analysis</p>
        </div>
        <button className="download-report-btn" onClick={downloadPDF} style={{marginLeft: 'auto', display: 'flex', gap: '8px', alignItems: 'center'}}>
          <Download size={18} /> Export PDF
        </button>
      </div>

      <div className="tab-navigation">
        <button className={`tab-btn ${activeTab === "trends" ? "active" : ""}`} onClick={() => setActiveTab("trends")}>📈 Season Trends</button>
        <button className={`tab-btn ${activeTab === "daily" ? "active" : ""}`} onClick={() => setActiveTab("daily")}>📅 Daily Action Plan</button>
      </div>

      {activeTab === "daily" && (
        <div className="fade-in">
          <div className="timeline-selector-container">
            <h3>Select Date:</h3>
            <div className="monthly-groups-wrapper">
              {Object.entries(groupedByMonth).map(([month, days]) => (
                <div key={month} className="month-group">
                  <span className="month-label">{month}</span>
                  <div className="days-grid">
                    {days.map((item) => (
                      <button 
                        key={item.date} 
                        className={`day-pill ${item.originalIndex === selectedIndex ? "active" : ""}`}
                        onClick={() => {
                            setSelectedIndex(item.originalIndex);
                            setShowAdvisory(false);
                        }}
                      >
                        <span className="day-number">{item.date.split("-")[2]}</span>
                        <span className={`mini-dot ${item.final_label ? item.final_label.toLowerCase().replace(" ", "-") : "no-data"}`}></span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel daily-detail-panel">
            <div className="daily-header">
              <h2 className="flex-center"><Calendar size={20} style={{marginRight: '10px'}}/> {selectedDay.date}</h2>
              <div className={`status-badge ${hasSatelliteData ? 'active' : 'inactive'}`}>
                {hasSatelliteData ? <CheckCircle size={18} /> : <Info size={18} />}
                {hasSatelliteData ? "Live Update" : "Historical Data"}
              </div>
            </div>

            <div className="weather-cards-row">
              <div className="weather-card blue-glass">
                <div className="icon-wrapper blue-icon"><CloudRain size={22} /></div>
                <div className="weather-info"><span className="weather-label">Rain</span><span className="weather-value">{selectedDay.rainfall_mm} mm</span></div>
              </div>
              <div className="weather-card orange-glass">
                <div className="icon-wrapper orange-icon"><ThermometerSun size={22} /></div>
                <div className="weather-info"><span className="weather-label">Temp</span><span className="weather-value">{selectedDay.max_temp_c} °C</span></div>
              </div>
              <div className="weather-card purple-glass">
                <div className="icon-wrapper purple-icon"><Wind size={22} /></div>
                <div className="weather-info"><span className="weather-label">Wind</span><span className="weather-value">{selectedDay.wind_speed_kmh} km/h</span></div>
              </div>
              <div className="weather-card cyan-glass">
                <div className="icon-wrapper cyan-icon"><Droplets size={22} /></div>
                <div className="weather-info"><span className="weather-label">Humidity</span><span className="weather-value">{selectedDay.humidity}%</span></div>
              </div>
            </div>

            <div className="daily-content premium-layout">
              <div className="satellite-view-card">
                <div className="card-header"><Satellite size={18} /> <span>Field Heatmap</span></div>
                {hasSatelliteData ? (
                  <img src={selectedDay.image_url} alt="Field Status" className="main-sat-img" />
                ) : (
                  <div className="placeholder-sat">Using last known satellite state.</div>
                )}
              </div>

              <div className="stats-analysis-card">
                <div className="pie-section">
                    <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value" stroke="none">
                        {pieData.map((entry, index) => <Cell key={index} fill={COLORS[index]} />)}
                        </Pie>
                        <PieTooltip />
                    </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="percentage-list">
                  {['Healthy', 'Moderate', 'Unhealthy'].map((label, i) => (
                    <div className="stat-row" key={label}>
                      <span className="stat-name">{label}</span>
                      <div className="stat-bar-bg">
                        <div className={`stat-bar-fill ${label.toLowerCase()}`} style={{width: `${selectedDay[`${label.toLowerCase()}_pct`] || 0}%`}}></div>
                      </div>
                      <span className="stat-value">{Number(selectedDay[`${label.toLowerCase()}_pct`] || 0).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="action-trigger-container">
              <button 
                className={`premium-action-btn ${showAdvisory ? "active" : ""}`}
                onClick={() => setShowAdvisory(!showAdvisory)}
              >
                <div className="btn-content">
                  <Sparkles size={20} className="sparkle-icon" />
                  <span>{showAdvisory ? "Hide Plan" : "Generate Farmer Action Plan"}</span>
                </div>
                {showAdvisory ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
            </div>

            {showAdvisory && (
              <div className="glass-panel advisory-panel fade-in-bottom">
                <div className="advisory-list">
                  {recommendations.length > 0 ? (
                    recommendations.map((rec, idx) => (
                      <div key={idx} className={`advisory-item ${rec.type}`}>
                        <div className="advisory-icon">{rec.icon}</div>
                        <p>{rec.text}</p>
                      </div>
                    ))
                  ) : (
                    <div className="advisory-item success">
                      <CheckCircle size={18} />
                      <p>Field conditions are stable based on {selectedDay.healthy_pct}% health.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "trends" && (
        <div className="fade-in">
             <div className="sub-tab-nav">
                <button className={`sub-tab-btn ${trendView === "crop" ? "active" : ""}`} onClick={() => setTrendView("crop")}>🌿 Growth Trend</button>
                <button className={`sub-tab-btn ${trendView === "weather" ? "active" : ""}`} onClick={() => setTrendView("weather")}>🌦️ Rainfall History</button>
            </div>
            <div className="glass-panel main-chart-panel">
                {trendView === "crop" ? (
                    <ResponsiveContainer width="100%" height={400}>
                        <ComposedChart data={lineChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                            <XAxis 
                                dataKey="date" 
                                stroke="#94a3b8" 
                                tickFormatter={(str) => str.split('-').slice(1).join('/')}
                            />
                            <YAxis stroke="#94a3b8" unit="%" domain={[0, 100]} />
                            <LineTooltip contentStyle={{ backgroundColor: "#1e293b", border: "none" }} />
                            <Legend verticalAlign="top" height={36}/>
                            {/* CRITICAL FIX: connectNulls and Number formatting */}
                            <Line connectNulls type="monotone" dataKey="Healthy" stroke="#10b981" strokeWidth={3} dot={{r: 4}} />
                            <Line connectNulls type="monotone" dataKey="Moderate" stroke="#f59e0b" strokeWidth={3} dot={{r: 4}} />
                            <Line connectNulls type="monotone" dataKey="Unhealthy" stroke="#ef4444" strokeWidth={3} dot={{r: 4}} />
                        </ComposedChart>
                    </ResponsiveContainer>
                ) : (
                    <ResponsiveContainer width="100%" height={400}>
                        <BarChart data={lineChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                            <XAxis dataKey="date" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" unit="mm" />
                            <LineTooltip contentStyle={{ backgroundColor: "#1e293b", border: "none" }} />
                            <Bar dataKey="Rainfall" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
      )}
    </div>
  );
}

export default Results;