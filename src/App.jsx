import API_URL from "./api";
import { motion } from "framer-motion";
import { Dumbbell, Lock, User, ArrowUpRight } from "lucide-react";
import "./index.css";
import { useState, useEffect } from "react";
import Dashboard from "./pages/Dashboard";
import Members from "./pages/Members";

function App() {
  const [username, setUsername] = useState("");
const [password, setPassword] = useState("");
const [error, setError] = useState("");
const [loading, setLoading] = useState(false);
const [showPassword, setShowPassword] = useState(false);

if (window.location.pathname === "/dashboard") {
  return <Dashboard />;
}

useEffect(() => {
  const token = localStorage.getItem("equinoxToken");

  if (token && window.location.pathname !== "/dashboard") {
    window.location.replace("/dashboard");
  }

  if (!token && window.location.pathname === "/dashboard") {
    window.location.replace("/");
  }
}, []);

const handleLogin = async (e) => {
  e.preventDefault();

  setError("");
  setLoading(true);

  try {
    const response = await fetch(
      `${API_URL}/api/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Login failed");
    }
    localStorage.setItem("equinoxToken", data.token);

    

    window.location.href = "/dashboard";
  } catch (error) {
    setError(error.message || "Unable to connect to server");
  } finally {
    setLoading(false);
  }
};

  return (
    <main className="login-page">
      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="login-logo">
          <Dumbbell size={25} />
          <span>EQUINOX<span className="red-dot">.</span></span>
        </div>

        <span className="login-label">PRIVATE MANAGEMENT PORTAL</span>

        <h1>
          WELCOME
          <br />
          <span>BACK.</span>
        </h1>

        <p className="login-description">
          Sign in to access the EQUINOX management dashboard.
        </p>

        <form className="login-form" onSubmit={handleLogin}>
          <label>USERNAME</label>
          <div className="login-input">
            <User size={18} />
            <input
  type="text"
  placeholder="Enter your username"
  value={username}
  onChange={(e) => setUsername(e.target.value)}
  required
/>
          </div>

          <label>PASSWORD</label>
          <div className="login-input">
  <Lock size={18} />
  <input
    type={showPassword ? "text" : "password"}
    placeholder="Enter your password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    required
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowPassword(!showPassword)}
  >
    {showPassword ? "HIDE" : "SHOW"}
  </button>
</div>
          <button type="submit" disabled={loading}>
  {loading ? "SIGNING IN..." : "SIGN IN"}
  <ArrowUpRight size={18} />
</button>

{error && <p className="login-error">{error}</p>}
</form>

        <div className="login-footer">
          <span>AUTHORIZED ACCESS ONLY</span>
          <span>© 2026 EQUINOX FITNESS</span>
        </div>
      </motion.div>
    </main>
  );
}

export default App;
