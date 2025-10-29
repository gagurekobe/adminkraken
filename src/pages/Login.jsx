import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../pages/CSS/Login.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../config";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!username.trim() || !password.trim()) {
      toast.error("Please fill in all fields", {
        position: "bottom-center",
        autoClose: 3000,
      });
      return;
    }
    
    setLoading(true);
    try {
      const response = await axios.post(
        `${config.BACKEND_URL}/api/admin/login-administrator`,
        { username, password }
      );
      
      // Store token and role in sessionStorage
      sessionStorage.setItem("token", response.data.token);
      sessionStorage.setItem("userRole", response.data.role);
      sessionStorage.setItem("userFirstName", response.data.firstName);
      sessionStorage.setItem("userLastName", response.data.lastName);
      
      // Clear form
      
      // Navigate to dashboard after a short delay
      setTimeout(() => {
        navigate("/dashboard");
        setUsername("");
      setPassword("");
      }, 20);
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Invalid username or password!";
      toast.error(errorMessage, {
        position: "bottom-center",
        autoClose: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-top-container">
      <div className="login-container">
        <div className="login-content">
          <div className="login-title-content">
            <img src="/logo.png" alt="Kraken Logo" />
            <h1>Kraken Admin</h1>
          </div>
          <h2>Administrator Login</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-content">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={username}
                placeholder="Enter your username"
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="form-content">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={password}
                placeholder="Enter your password"
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="form-content">
              <button type="submit" disabled={loading}>
                {loading ? (
                  <div className="loading-container">
                    <div className="spinner"></div>
                    <span>Logging in...</span>
                  </div>
                ) : (
                  "Login"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default Login;