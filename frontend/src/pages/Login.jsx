import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./login.css";

function Login() {
  const [user, setUser] = useState({ username: "", password: "" });
  const navigate = useNavigate();

  const handleLogin = () => {
    if (!user.username || !user.password) {
      alert("Enter username & password");
      return;
    }

    // ✅ Dummy login
    localStorage.setItem("token", "demo_user");

    navigate("/dashboard");
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>🌾 Crop Health Monitoring</h2>

        <input
          type="text"
          placeholder="Username"
          onChange={(e) => setUser({ ...user, username: e.target.value })}
        />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setUser({ ...user, password: e.target.value })}
        />

        <button onClick={handleLogin}>Login</button>
      </div>
    </div>
  );
}

export default Login;