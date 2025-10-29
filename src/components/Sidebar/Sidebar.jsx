import React, { useState, useEffect } from "react";
import {
  FaTachometerAlt,
  FaUser,
  FaSignOutAlt,
  FaUsers,
  FaRegChartBar,
  FaExchangeAlt,
  FaArrowDown,
  FaComment,
  FaDollarSign,
  FaUserShield,
  FaWallet,
  FaIdBadge,
  FaGift,
  FaBars,
  FaTimes
} from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";
import "./Sidebar.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../../config";

const Sidebar = ({ toggleSidebar, isSidebarVisible }) => {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [userRole, setUserRole] = useState();
  const navigate = useNavigate();
  const location = useLocation();

  const toggleUserDropdown = () => {
    setShowUserDropdown(!showUserDropdown);
  };

  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const token = sessionStorage.getItem("token");
        if (!token) return;

        const decoded = jwtDecode(token);
        const userId = decoded.id;

        const response = await axios.get(
          `${config.BACKEND_URL}/api/admin/adminUser/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 200) {
          setUserRole(response.data.role);
        } else {
          // Error handling without console.log
        }
      } catch (error) {
        // Error handling without console.log
      }
    };

    fetchUserRole();
  }, []);

  const handleLogout = async () => {
    try {
      const token = sessionStorage.getItem("token");
      if (!token) {
        toast.error("No token found. Please log in again.");
        return;
      }

      const decoded = jwtDecode(token);
      const userId = decoded.id;

      const response = await axios.post(
        `${config.BACKEND_URL}/api/admin/admin-logout`,
        { userId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 200) {
        sessionStorage.removeItem("token");
        navigate("/");
        toast.success("Logout successful!");
      } else {
        toast.error("Logout failed. Please try again!");
      }
    } catch (error) {
      // Error handling without console.log
      toast.error("Logout failed. Please try again!");
    }
  };

  // Function to determine if a link is active
  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <>
      {/* Mobile toggle button */}
      <button 
        className="sidebar-toggle-btn" 
        onClick={toggleSidebar}
        style={{ display: isSidebarVisible ? 'none' : 'flex' }}
      >
        <FaBars />
      </button>

      {/* Sidebar */}
      <div className={`sidebar ${isSidebarVisible ? "sidebar-visible" : "sidebar-hidden"}`}>
        {/* Sidebar Logo */}
        <div className="sidebar-logo">
          <h2>Kraken Admin</h2>
        </div>

        {/* Close button for mobile */}
        <button 
          className="sidebar-close-btn" 
          onClick={toggleSidebar}
        >
          <FaTimes />
        </button>

        <ul>
          {(userRole === "admin" || userRole === "superadmin") && (
            <>
              <li className={isActive("/dashboard") ? "active" : ""}>
                <Link to="/dashboard">
                  <FaTachometerAlt /> Dashboard
                </Link>
              </li>
              <li className={isActive("/trades") ? "active" : ""}>
                <Link to="/trades">
                  <FaRegChartBar /> Trades
                </Link>
              </li>
              <li className={isActive("/deposits") ? "active" : ""}>
                <Link to="/deposits">
                  <FaDollarSign /> Deposit requests
                </Link>
              </li>
              <li className={isActive("/withdrawals") ? "active" : ""}>
                <Link to="/withdrawals">
                  <FaArrowDown /> Withdrawals
                </Link>
              </li>
              <li className={isActive("/identity") ? "active" : ""}>
                <Link to="/identity">
                  <FaIdBadge /> Manage identity
                </Link>
              </li>
              <li className={isActive("/user-rewards") ? "active" : ""}>
                <Link to="/user-rewards">
                  <FaGift /> Deposit Rewards
                </Link>
              </li>
              <li className={isActive("/users-list") ? "active" : ""}>
                <Link to="/users-list">
                  <FaUserShield /> Administrators
                </Link>
              </li>
              <li className={isActive("/customers") ? "active" : ""}>
                <Link to="/customers">
                  <FaUsers /> Users
                </Link>
              </li>
              <li className={isActive("/deposit") ? "active" : ""}>
                <Link to="/deposit">
                  <FaUser /> Deposit to User
                </Link>
              </li>
              <li className={isActive("/demo-user-deposit") ? "active" : ""}>
                <Link to="/demo-user-deposit">
                  <FaUser /> Deposit to Demo User
                </Link>
              </li>
              <li className={isActive("/manageaddress") ? "active" : ""}>
                <Link to="/manageaddress">
                  <FaWallet /> Manage addresses
                </Link>
              </li>
              <li className={isActive("/deposit-history") ? "active" : ""}>
                <Link to="/deposit-history">
                  <FaUser /> Deposit history
                </Link>
              </li>
              <li className={isActive("/chat") ? "active" : ""}>
                <Link to="/chat">
                  <FaComment /> Chat
                </Link>
              </li>
            </>
          )}
          {userRole === "support" && (
            <>
              <li className={isActive("/dashboard") ? "active" : ""}>
                <Link to="/dashboard">
                  <FaTachometerAlt /> Dashboard
                </Link>
              </li>
              <li className={isActive("/chat") ? "active" : ""}>
                <Link to="/chat">
                  <FaComment /> Chat
                </Link>
              </li>
            </>
          )}
          <li className="logout-btn">
            <Link to="#" onClick={handleLogout}>
              <FaSignOutAlt /> Logout
            </Link>
          </li>
        </ul>
      </div>
    </>
  );
};

export default Sidebar;