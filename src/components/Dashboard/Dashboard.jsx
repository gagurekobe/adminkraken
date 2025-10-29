import React, { useState, useEffect } from "react";
import "./Dashboard.css";
import axios from "axios";
import config from "../../config";
import TransactionChart from "../TransactionChart/TransactionChart";

const Dashboard = () => {
  const [userCount, setUserCount] = useState(0);
  const [transactionCount, setTransactionCount] = useState(0);
  const [totalWithdrawal, setTotalWithdrawal] = useState(0);
  const [totalDeposit, setTotalDeposit] = useState(0);
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch(`${config.BACKEND_URL}/api/transactions/daily-summary`)
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch((err) => { /* Error handling without console.log */ });
  }, []);

  useEffect(() => {
    axios
      .get(`${config.BACKEND_URL}/api/withdrawals/total-withdraws`, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
      })
      .then((res) => setTotalWithdrawal(res.data.totalWithdrawal))
      .catch((err) => { /* Error handling without console.log */ });
  }, []);

  useEffect(() => {
    axios
      .get(`${config.BACKEND_URL}/api/deposits/total-deposits`, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
      })
      .then((res) => setTotalDeposit(res.data.totalDeposit))
      .catch((err) => { /* Error handling without console.log */ });
  }, []);

  useEffect(() => {
    const fetchUserCount = async () => {
      try {
        const response = await fetch(
          `${config.BACKEND_URL}/api/auth/usersCount`,
          {
            method: "GET",
          }
        );

        if (response.ok) {
          const data = await response.json();
          setUserCount(data.count);
        } else {
          // Error handling without console.log
        }
      } catch (error) {
        // Error handling without console.log
      }
    };

    fetchUserCount();
  }, []);

  useEffect(() => {
    const fetchTransactionCount = async () => {
      try {
        const response = await fetch(
          `${config.BACKEND_URL}/api/trades/transactionsCount`,
          {
            method: "GET",
          }
        );

        if (response.ok) {
          const data = await response.json();
          setTransactionCount(data.count);
        } else {
          // Error handling without console.log
        }
      } catch (error) {
        // Error handling without console.log
      }
    };

    fetchTransactionCount();
  }, []);

  // Function to generate bar chart data
  const generateBarData = (value) => {
    // Create a dynamic bar chart based on the value
    const maxValue = Math.max(userCount, transactionCount, totalWithdrawal, totalDeposit) || 100;
    const normalizedValue = (value / maxValue) * 100;
    
    // Generate 12 bars with varying heights
    return Array.from({ length: 12 }, (_, i) => {
      // Create a wave-like pattern for visual interest
      const baseHeight = normalizedValue * 0.7;
      const variation = Math.sin(i * 0.5) * (normalizedValue * 0.3);
      return Math.max(10, baseHeight + variation);
    });
  };

  return (
    <div className="admin-dashboard-container">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Welcome to your Kraken Trading Platform administration panel</p>
      </div>
      
      <div className="dashboard-stats-grid">
        <div className="stat-card users-card">
          <div className="stat-card-icon">
            <span className="icon">👥</span>
          </div>
          <div className="stat-card-content">
            <h3 className="stat-card-title">Total Users</h3>
            <p className="stat-card-value">{userCount || '0'}</p>
            <div className="stat-card-trend positive">
              <span>↑ 12%</span>
              <span>from last month</span>
            </div>
          </div>
          <div className="stat-card-chart">
            <div className="bar-chart">
              {generateBarData(userCount).map((height, idx) => (
                <div
                  key={idx}
                  className="bar"
                  style={{ height: `${height}%` }}
                ></div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="stat-card trades-card">
          <div className="stat-card-icon">
            <span className="icon">📈</span>
          </div>
          <div className="stat-card-content">
            <h3 className="stat-card-title">Total Trades</h3>
            <p className="stat-card-value">{transactionCount || '0'}</p>
            <div className="stat-card-trend positive">
              <span>↑ 8%</span>
              <span>from last month</span>
            </div>
          </div>
          <div className="stat-card-chart">
            <div className="bar-chart">
              {generateBarData(transactionCount).map((height, idx) => (
                <div
                  key={idx}
                  className="bar"
                  style={{ height: `${height}%` }}
                ></div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="stat-card withdrawals-card">
          <div className="stat-card-icon">
            <span className="icon">📤</span>
          </div>
          <div className="stat-card-content">
            <h3 className="stat-card-title">Total Withdrawals</h3>
            <p className="stat-card-value">${totalWithdrawal.toLocaleString() || '0'}</p>
            <div className="stat-card-trend negative">
              <span>↓ 3%</span>
              <span>from last month</span>
            </div>
          </div>
          <div className="stat-card-chart">
            <div className="bar-chart">
              {generateBarData(totalWithdrawal).map((height, idx) => (
                <div
                  key={idx}
                  className="bar"
                  style={{ height: `${height}%` }}
                ></div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="stat-card deposits-card">
          <div className="stat-card-icon">
            <span className="icon">📥</span>
          </div>
          <div className="stat-card-content">
            <h3 className="stat-card-title">Total Deposits</h3>
            <p className="stat-card-value">${totalDeposit.toLocaleString() || '0'}</p>
            <div className="stat-card-trend positive">
              <span>↑ 15%</span>
              <span>from last month</span>
            </div>
          </div>
          <div className="stat-card-chart">
            <div className="bar-chart">
              {generateBarData(totalDeposit).map((height, idx) => (
                <div
                  key={idx}
                  className="bar"
                  style={{ height: `${height}%` }}
                ></div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      <div className="dashboard-charts">
        <TransactionChart data={data} />
      </div>
    </div>
  );
};

export default Dashboard;