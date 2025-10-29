import React, { useState, useEffect } from "react";
import "./ChangePassword.css";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";
import config from "../../config";
import { FaLock, FaKey, FaSave } from "react-icons/fa";

const ChangePassword = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password must match");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters long");
      return;
    }

    try {
      const token = sessionStorage.getItem('token');
      const decoded = jwtDecode(token);
      const userId = decoded.id;
      const response = await fetch(`${config.BACKEND_URL}/api/admin/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }
      
      toast.success("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="settings-dashboard">
      <div className="settings-header">
        <h1>Password Settings</h1>
        <p>Manage your account security</p>
      </div>
      
      <div className="settings-content">
        <div className="settings-card">
          <div className="card-header">
            <h2><FaLock /> Change Password</h2>
            <p>Update your account password for enhanced security</p>
          </div>
          
          <form onSubmit={handlePasswordSubmit} className="settings-form">
            <div className="form-group">
              <label htmlFor="currentPassword">
                <FaLock /> Current Password
              </label>
              <input
                type="password"
                id="currentPassword"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="newPassword">
                <FaKey /> New Password
              </label>
              <input
                type="password"
                id="newPassword"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                required
              />
              <small className="form-hint">Password must be at least 6 characters long</small>
            </div>
            
            <div className="form-group">
              <label htmlFor="confirmPassword">
                <FaKey /> Confirm New Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                required
              />
            </div>
            
            <button type="submit" className="btn btn-primary">
              <FaSave /> Update Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;