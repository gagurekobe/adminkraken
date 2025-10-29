import React, { useState, useEffect } from "react";
import "./ChangePassword.css"; // Reusing the same CSS
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";
import config from "../../config";
import { FaUser, FaEnvelope, FaSave } from "react-icons/fa";

const Profile = () => {
  const [adminInfo, setAdminInfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    username: ""
  });
  const [newAdminInfo, setNewAdminInfo] = useState({
    firstName: "",
    lastName: "",
    email: ""
  });

  // Load admin info on component mount
  useEffect(() => {
    const fetchAdminInfo = async () => {
      const token = sessionStorage.getItem('token');
      if (token) {
        try {
          const decoded = jwtDecode(token);
          const userId = decoded.id;
          
          // Fetch actual admin info from the API
          const response = await fetch(`${config.BACKEND_URL}/api/admin/adminUser/${userId}`, {
            headers: {
              "Authorization": `Bearer ${token}`
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            setAdminInfo({
              firstName: data.firstName || "",
              lastName: data.lastName || "",
              email: data.email || "",
              username: data.username || ""
            });
            setNewAdminInfo({
              firstName: data.firstName || "",
              lastName: data.lastName || "",
              email: data.email || ""
            });
          } else {
            // Fallback to JWT data if API call fails
            setAdminInfo({
              firstName: decoded.firstName || "",
              lastName: decoded.lastName || "",
              email: decoded.email || "",
              username: decoded.username || ""
            });
            setNewAdminInfo({
              firstName: decoded.firstName || "",
              lastName: decoded.lastName || "",
              email: decoded.email || ""
            });
          }
        } catch (error) {
          // Error handling without console.log
          // Fallback to JWT data if API call fails
          const decoded = jwtDecode(token);
          setAdminInfo({
            firstName: decoded.firstName || "",
            lastName: decoded.lastName || "",
            email: decoded.email || "",
            username: decoded.username || ""
          });
          setNewAdminInfo({
            firstName: decoded.firstName || "",
            lastName: decoded.lastName || "",
            email: decoded.email || ""
          });
        }
      }
    };

    fetchAdminInfo();
  }, []);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = sessionStorage.getItem('token');
      const decoded = jwtDecode(token);
      const userId = decoded.id;
      
      const response = await fetch(`${config.BACKEND_URL}/api/admin/update-profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          userId,
          ...newAdminInfo
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }
      
      // Update local admin info
      setAdminInfo({
        ...adminInfo,
        ...newAdminInfo
      });
      
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="settings-dashboard">
      <div className="settings-header">
        <h1>Profile Settings</h1>
        <p>Manage your profile information</p>
      </div>
      
      <div className="settings-content">
        <div className="settings-card">
          <div className="card-header">
            <h2><FaUser /> Profile Information</h2>
            <p>Update your personal information</p>
          </div>
          
          <form onSubmit={handleProfileSubmit} className="settings-form">
            <div className="form-group">
              <label htmlFor="username">
                <FaUser /> Username
              </label>
              <input
                type="text"
                id="username"
                value={adminInfo.username}
                disabled
                className="disabled-input"
              />
              <small className="form-hint">Username cannot be changed</small>
            </div>
            
            <div className="form-group">
              <label htmlFor="firstName">
                <FaUser /> First Name
              </label>
              <input
                type="text"
                id="firstName"
                value={newAdminInfo.firstName}
                onChange={(e) => setNewAdminInfo({...newAdminInfo, firstName: e.target.value})}
                placeholder="Enter first name"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="lastName">
                <FaUser /> Last Name
              </label>
              <input
                type="text"
                id="lastName"
                value={newAdminInfo.lastName}
                onChange={(e) => setNewAdminInfo({...newAdminInfo, lastName: e.target.value})}
                placeholder="Enter last name"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="email">
                <FaEnvelope /> Email Address
              </label>
              <input
                type="email"
                id="email"
                value={newAdminInfo.email}
                onChange={(e) => setNewAdminInfo({...newAdminInfo, email: e.target.value})}
                placeholder="Enter email address"
                required
              />
            </div>
            
            <button type="submit" className="btn btn-primary">
              <FaSave /> Update Profile
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;