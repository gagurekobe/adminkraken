import React, { useState, useEffect } from "react";
import "./TopNav.css";
import { useNavigate } from "react-router-dom";
import { FaBars } from "react-icons/fa";
import { getUserName } from "../../utils/roleUtils";

const TopNav = ({ toggleSidebar }) => {
  const [userRole, setUserRole] = useState("");
  const [userName, setUserName] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Get user role and name from sessionStorage
    const role = sessionStorage.getItem("userRole") || "Admin";
    const name = getUserName();
    
    setUserRole(role);
    setUserName(name);
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("userRole");
    sessionStorage.removeItem("userFirstName");
    sessionStorage.removeItem("userLastName");
    navigate("/");
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  const handleProfileClick = () => {
    navigate("/settings/profile");
    setShowDropdown(false);
  };

  const handleChangePasswordClick = () => {
    navigate("/settings/password");
    setShowDropdown(false);
  };

  return (
    <div className="topNav-container">
      <div className="topNav-left">
        <button className="sidebar-toggle-btn" onClick={toggleSidebar}>
          <FaBars />
        </button>
      </div>
      
      <div className="topNav-center">
        <div className="nav-text">
          <h2>Admin Dashboard</h2>
        </div>
      </div>
      
      <div className="topNav-right">
        <div className="user-info">
          <p>Welcome,</p>
          <p><span>{userName}</span></p>
        </div>
        <div className="user-dropdown" onClick={toggleDropdown}>
          <img
            src={`https://ui-avatars.com/api/?name=${userName}&background=4caf50&color=fff`}
            alt="User Avatar"
            className={showDropdown ? "avatar-active" : ""}
          />
          {showDropdown && (
            <div className="dropdown-menu">
              <div className="dropdown-item" onClick={handleProfileClick}>
                Profile
              </div>
              <div className="dropdown-item" onClick={handleChangePasswordClick}>
                Change Password
              </div>
              <div className="dropdown-item" onClick={handleLogout}>
                Logout
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopNav;