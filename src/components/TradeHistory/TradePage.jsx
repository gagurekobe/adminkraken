import React, { useEffect, useState } from "react";
import { FaCopy, FaEdit, FaTrash, FaSearch, FaFilter } from "react-icons/fa";
import "./TradePage.css";
import { ToastContainer, toast } from "react-toastify";
import config from "../../config";
import Swal from 'sweetalert2';

const TradesPage = () => {
  const [trades, setTrades] = useState([]);
  const [isEditPopupOpen, setIsEditPopupOpen] = useState(false);
  const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
  const [currentTrade, setCurrentTrade] = useState(null);
  const [newTradeAmount, setNewTradeAmount] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [newWinLoseStatus, setNewWinLoseStatus] = useState("");
  const [newExpirationTime, setNewExpirationTime] = useState("");
  const [newEstimatedIncome, setNewEstimatedIncome] = useState("");
  const [newCreatedAt, setNewCreatedAt] = useState("");
  
  // New states for filtering and search
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [winLoseFilter, setWinLoseFilter] = useState("All");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetch(`${config.BACKEND_URL}/api/trades/all-user-trades`, {
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    })
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const sortedTrades = data.sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
          setTrades(sortedTrades);
        } else {
          console.error("Fetched data is not an array:", data);
        }
      })
      .catch((error) => console.error("Error fetching trades:", error));
  }, []);

  // Filter trades based on search and filters
  const filteredTrades = trades.filter(trade => {
    const matchesSearch = 
      (trade.userId?.firstName && trade.userId.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (trade.userId?.lastName && trade.userId.lastName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (trade.tradePair && trade.tradePair.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === "All" || trade.status === statusFilter;
    const matchesWinLose = winLoseFilter === "All" || trade.winLose === winLoseFilter;
    
    return matchesSearch && matchesStatus && matchesWinLose;
  });

  const handleApprove = async (tradeId) => {
    try {
      const response = await fetch(
        `${config.BACKEND_URL}/api/trades/approve/${tradeId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const updatedTrades = trades.map((trade) =>
          trade._id === tradeId ? { ...trade, status: "Completed" } : trade
        );
        setTrades(updatedTrades);
        toast.success("Trade approved successfully.", {
          position: "top-center",
          autoClose: 3000,
        });
      } else {
        toast.error("Error approving trade.", {
          position: "top-center",
          autoClose: 3000,
        });
      }
    } catch (error) {
      console.error("Error approving trade:", error);
    }
  };

  const handleReject = async (tradeId) => {
    try {
      const response = await fetch(
        `${config.BACKEND_URL}/api/trades/reject/${tradeId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const updatedTrades = trades.map((trade) =>
          trade._id === tradeId ? { ...trade, status: "Rejected" } : trade
        );
        setTrades(updatedTrades);
        toast.success("Trade rejected successfully...", {
          position: "top-center",
          autoClose: 3000,
        });
      } else {
        toast.error("Error rejecting trade!", {
          position: "top-center",
          autoClose: 3000,
        });
      }
    } catch (error) {
      console.error("Error rejecting trade:", error);
    }
  };

  const handleEdit = async () => {
    try {
      const response = await fetch(
        `${config.BACKEND_URL}/api/trades/edit/${currentTrade._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            tradingAmount: newTradeAmount,
            estimatedIncome: newEstimatedIncome,
            expirationTime: newExpirationTime,
            status: newStatus,
            winLose: newWinLoseStatus,
            createdAt: newCreatedAt
          }),
        }
      );

      if (response.ok) {
        const updatedTrades = trades.map((trade) =>
          trade._id === currentTrade._id
            ? {
                ...trade,
                tradingAmount: newTradeAmount,
                estimatedIncome: newEstimatedIncome,
                expirationTime: newExpirationTime,
                status: newStatus,
                winLose: newWinLoseStatus,
                createdAt: newCreatedAt
              }
            : trade
        );
        setTrades(updatedTrades);
        setIsEditPopupOpen(false);
        toast.success("Trade edited successfully.", {
          position: "top-center",
          autoClose: 3000,
        });
      } else {
        toast.error("Error editing trade!", {
          position: "top-center",
          autoClose: 3000,
        });
      }
    } catch (error) {
      console.error("Error editing trade:", error);
    }
  };

  const handleDelete = async () => {
    // Check if currentTrade exists before proceeding
    if (!currentTrade || !currentTrade._id) {
      toast.error("No trade selected for deletion.", {
        position: "top-center",
        autoClose: 3000,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: "This action cannot be undone!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await fetch(
            `${config.BACKEND_URL}/api/trades/delete/${currentTrade._id}`,
            {
              method: "DELETE",
              headers: {
                "Authorization": `Bearer ${sessionStorage.getItem("token")}`,
                "Content-Type": "application/json",
              },
            }
          );
  
          if (response.ok) {
            const updatedTrades = trades.filter(
              (trade) => trade._id !== currentTrade._id
            );
            setTrades(updatedTrades);
            setIsDeletePopupOpen(false);
            toast.success("Trade deleted successfully.", {
              position: "top-center",
              autoClose: 3000,
            });
          } else {
            const errorData = await response.json().catch(() => ({}));
            toast.error(errorData.message || "Error deleting trade", {
              position: "top-center",
              autoClose: 3000,
            });
          }
        } catch (error) {
          console.error("Error deleting trade:", error);
          toast.error("Something went wrong: " + error.message, {
            position: "top-center",
            autoClose: 3000,
          });
        }
      }
    });
  };

  // Pagination logic
  const indexOfLastTrade = currentPage * itemsPerPage;
  const indexOfFirstTrade = indexOfLastTrade - itemsPerPage;
  const currentTrades = filteredTrades.slice(indexOfFirstTrade, indexOfLastTrade);
  const totalPages = Math.ceil(filteredTrades.length / itemsPerPage);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Processing":
        return { backgroundColor: "#fef3c7", color: "#92400e" };
      case "Completed":
        return { backgroundColor: "#dcfce7", color: "#15803d" };
      case "Rejected":
        return { backgroundColor: "#fee2e2", color: "#b91c1c" };
      default:
        return { backgroundColor: "#f3f4f6", color: "#374151" };
    }
  };

  const getWinLoseStyle = (winLose) => {
    switch (winLose) {
      case "Pending":
        return { backgroundColor: "#fef3c7", color: "#92400e" };
      case "Win":
        return { backgroundColor: "#dcfce7", color: "#15803d", fontWeight: "bold" };
      case "Lose":
        return { backgroundColor: "#fee2e2", color: "#b91c1c", fontWeight: "bold" };
      default:
        return { backgroundColor: "#f3f4f6", color: "#374151" };
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="trades-dashboard">
      <div className="trades-header">
        <h1>Trade Management</h1>
        <p>Manage and monitor all user trading activities</p>
      </div>
      
      <div className="trades-controls">
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by user name or trade pair..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filters-container">
          <div className="filter-group">
            <FaFilter className="filter-icon" />
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="filter-select"
            >
              <option value="All">All Statuses</option>
              <option value="Processing">Processing</option>
              <option value="Completed">Completed</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          
          <div className="filter-group">
            <select 
              value={winLoseFilter} 
              onChange={(e) => setWinLoseFilter(e.target.value)}
              className="filter-select"
            >
              <option value="All">All Results</option>
              <option value="Win">Win</option>
              <option value="Lose">Lose</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>
      </div>
      
      <div className="trades-stats">
        <div className="stat-card">
          <h3>Total Trades</h3>
          <p className="stat-value">{trades.length}</p>
        </div>
        <div className="stat-card">
          <h3>Completed</h3>
          <p className="stat-value success">{trades.filter(t => t.status === "Completed").length}</p>
        </div>
        <div className="stat-card">
          <h3>Processing</h3>
          <p className="stat-value warning">{trades.filter(t => t.status === "Processing").length}</p>
        </div>
        <div className="stat-card">
          <h3>Wins</h3>
          <p className="stat-value success">{trades.filter(t => t.winLose === "Win").length}</p>
        </div>
      </div>
      
      <div className="trades-content">
        {filteredTrades.length > 0 ? (
          <>
            <div className="trades-table-container">
              <table className="trades-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>User</th>
                    <th>Trade Pair</th>
                    <th>Amount</th>
                    <th>Type</th>
                    <th>Income</th>
                    <th>Expiration</th>
                    <th>Status</th>
                    <th>Result</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentTrades.map((trade, index) => (
                    <tr key={trade._id}>
                      <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                      <td>
                        <div className="user-info">
                          <div className="user-avatar">
                            {trade.userId?.firstName?.charAt(0)}{trade.userId?.lastName?.charAt(0)}
                          </div>
                          <div className="user-details">
                            <div className="user-name" title={`${trade.userId?.firstName} ${trade.userId?.lastName}`}>
                              {trade.userId?.firstName} {trade.userId?.lastName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{trade.tradePair}/USDT</td>
                      <td>${trade.tradingAmountUSD?.toLocaleString()}</td>
                      <td>{trade.tradeType}</td>
                      <td>${parseFloat(trade.estimatedIncome || 0).toFixed(2)}</td>
                      <td>{trade.expirationTime}</td>
                      <td>
                        <span className="status-badge" style={getStatusStyle(trade.status)}>
                          {trade.status}
                        </span>
                      </td>
                      <td>
                        <span className="win-lose-badge" style={getWinLoseStyle(trade.winLose)}>
                          {trade.winLose}
                        </span>
                      </td>
                      <td>{formatDate(trade.createdAt)}</td>
                      <td>
                        <div className="action-buttons">
                          {trade.status === "Processing" && (
                            <>
                              <button
                                className="action-btn approve-btn"
                                onClick={() => handleApprove(trade._id)}
                                title="Approve"
                              >
                                Approve
                              </button>
                              <button
                                className="action-btn reject-btn"
                                onClick={() => handleReject(trade._id)}
                                title="Reject"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          <button
                            className="action-btn edit-btn"
                            onClick={() => {
                              setCurrentTrade(trade);
                              setNewExpirationTime(trade.expirationTime);
                              setNewEstimatedIncome(trade.estimatedIncome);
                              setNewStatus(trade.status);
                              setNewTradeAmount(trade.tradingAmountUSD);
                              setNewWinLoseStatus(trade.winLose);
                              setIsEditPopupOpen(true);
                              setNewCreatedAt(trade.createdAt);
                            }}
                            title="Edit"
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="action-btn delete-btn"
                            onClick={() => {
                              setCurrentTrade(trade);
                              handleDelete();
                            }}
                            title="Delete"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="pagination-container">
              <div className="pagination-info">
                <label htmlFor="rowsPerPage">Rows per page:</label>
                <select
                  id="rowsPerPage"
                  value={itemsPerPage}
                  onChange={handleItemsPerPageChange}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={20}>20</option>
                </select>
                <span>
                  {indexOfFirstTrade + 1}-{Math.min(indexOfLastTrade, filteredTrades.length)} of {filteredTrades.length}
                </span>
              </div>
              
              <div className="pagination-controls">
                <button 
                  onClick={handlePrevPage} 
                  disabled={currentPage === 1}
                  className="pagination-btn"
                >
                  Previous
                </button>
                <span className="pagination-pages">
                  Page {currentPage} of {totalPages}
                </span>
                <button 
                  onClick={handleNextPage} 
                  disabled={currentPage === totalPages}
                  className="pagination-btn"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="no-trades">
            <h3>No trades found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>

      {/* Edit Popup */}
      {isEditPopupOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Edit Trade Details</h2>
              <button 
                className="modal-close" 
                onClick={() => setIsEditPopupOpen(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Trade Amount</label>
                <input
                  type="text"
                  value={newTradeAmount}
                  onChange={(e) => setNewTradeAmount(e.target.value)}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Estimated Income</label>
                <input
                  type="text"
                  value={newEstimatedIncome}
                  onChange={(e) => setNewEstimatedIncome(e.target.value)}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Expiration Time</label>
                <input
                  type="text"
                  value={newExpirationTime}
                  onChange={(e) => setNewExpirationTime(e.target.value)}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="form-control"
                >
                  <option value="Processing">Processing</option>
                  <option value="Completed">Completed</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <div className="form-group">
                <label>Result</label>
                <select
                  value={newWinLoseStatus}
                  onChange={(e) => setNewWinLoseStatus(e.target.value)}
                  className="form-control"
                >
                  <option value="Pending">Pending</option>
                  <option value="Win">Win</option>
                  <option value="Lose">Lose</option>
                </select>
              </div>
              <div className="form-group">
                <label>Trade Date</label>
                <input
                  type="text"
                  value={newCreatedAt}
                  onChange={(e) => setNewCreatedAt(e.target.value)}
                  className="form-control"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setIsEditPopupOpen(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleEdit}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
};

export default TradesPage;