import React, { useEffect, useState } from "react";
import "./Withdrawals.css";
import config from "../../config";
import Swal from 'sweetalert2';
import { FaSearch, FaEdit, FaTrash } from "react-icons/fa";

const Withdrawals = () => {
  const [withdraws, setWithdraws] = useState([]);
  const [newAddress, setNewAddress] = useState('');
  const [newAmount, setNewAmount] = useState();
  const [newStatus, setNewStatus] = useState('');
  const [newWithdrawnAt, setNewWithdrawnAt] = useState('');
  const [currentWithdrawal, setCurrentWithdrawal] = useState(null);
  const [isEditPopupOpen, setIsEditPopupOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetch(`${config.BACKEND_URL}/api/withdrawals/all-withdrawal-histories`, {
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    })
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const sortedWithdrawals = data.sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
          setWithdraws(sortedWithdrawals);
        } else {
          console.error("Fetched data is not an array:", data);
        }
      })
      .catch((error) => console.error("Error fetching trades:", error));
  }, []);

  // Filter withdrawals based on search and filters
  const filteredWithdrawals = withdraws.filter(withdrawal => {
    const matchesSearch = 
      (withdrawal.userId?.firstName && withdrawal.userId.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (withdrawal.userId?.lastName && withdrawal.userId.lastName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (withdrawal.withdrawalAddress && withdrawal.withdrawalAddress.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === "All" || withdrawal.Status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleApproval = async (withdrawId) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you really want to approve this withdrawal?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, approve it!",
      cancelButtonText: "Cancel",
    });
  
    if (result.isConfirmed) {
      try {
        const response = await fetch(
          `${config.BACKEND_URL}/api/withdrawals/approve/${withdrawId}`,
          {
            method: "POST",
          }
        );
        const data = await response.json();
        if (data.success) {
          setWithdraws(
            withdraws.map((w) =>
              w._id === withdrawId ? { ...w, Status: "Approved" } : w
            )
          );
          Swal.fire("Approved!", "The withdrawal has been approved.", "success");
        } else {
          Swal.fire("Error", "Error approving withdrawal", "error");
        }
      } catch (error) {
        console.error("Error approving withdrawal:", error);
        Swal.fire("Error", "Something went wrong!", "error");
      }
    }
  };

  const handleRejection = async (withdrawId) => {
    const result = await Swal.fire({
      title: "Reject withdrawal?",
      text: "Are you sure you want to reject this withdrawal?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, reject it!",
      cancelButtonText: "Cancel",
    });
  
    if (result.isConfirmed) {
      try {
        const response = await fetch(
          `${config.BACKEND_URL}/api/withdrawals/reject/${withdrawId}`,
          {
            method: "POST",
          }
        );
        const data = await response.json();
        if (data.success) {
          setWithdraws(
            withdraws.map((w) =>
              w._id === withdrawId ? { ...w, Status: "Rejected" } : w
            )
          );
          Swal.fire("Rejected", "The withdrawal has been rejected.", "success");
        } else {
          Swal.fire("Error", "Error rejecting withdrawal", "error");
        }
      } catch (error) {
        console.error("Error rejecting withdrawal:", error);
        Swal.fire("Error", "Something went wrong!", "error");
      }
    }
  };

  const handleEdit = async () => {
    try {
      const response = await fetch(
        `${config.BACKEND_URL}/api/withdrawals/edit/${currentWithdrawal._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            withdrawalAddress: newAddress,
            amount: newAmount,
            Status: newStatus,
            createdAt: newWithdrawnAt,
          }),
        }
      );
  
      if (response.ok) {
        const updatedWithdrawal = withdraws.map((withdraw) =>
          withdraw._id === currentWithdrawal._id
            ? {
                ...withdraw,
                withdrawalAddress: newAddress,
                amount: newAmount,
                Status: newStatus,
                createdAt: newWithdrawnAt,
              }
            : withdraw
        );
        setWithdraws(updatedWithdrawal);
        setIsEditPopupOpen(false);
  
        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: 'Withdrawal edited successfully.',
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Error editing withdrawal request!',
          timer: 3000,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      console.error("Error editing withdrawal request:", error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Something went wrong while editing.',
        timer: 3000,
        showConfirmButton: false,
      });
    }
  };

  const handleDelete = async (withdraw) => {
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
            `${config.BACKEND_URL}/api/withdrawals/delete/${withdraw._id}`,
            {
              method: "DELETE",
            }
          );
  
          if (response.ok) {
            const updatedWithdrawal = withdraws.filter(
              (item) => item._id !== withdraw._id
            );
            setWithdraws(updatedWithdrawal);
  
            await Swal.fire({
              icon: 'success',
              title: 'Deleted!',
              text: 'Withdrawal deleted successfully.',
              timer: 2000,
              showConfirmButton: false,
            });
          } else {
            await Swal.fire({
              icon: 'error',
              title: 'Error!',
              text: 'Failed to delete withdrawal.',
            });
          }
        } catch (error) {
          console.error("Error deleting withdrawal:", error);
          await Swal.fire({
            icon: 'error',
            title: 'Error!',
            text: 'Something went wrong.',
          });
        }
      }
    });
  };

  // Pagination logic
  const indexOfLastWithdrawal = currentPage * itemsPerPage;
  const indexOfFirstWithdrawal = indexOfLastWithdrawal - itemsPerPage;
  const currentWithdrawals = filteredWithdrawals.slice(indexOfFirstWithdrawal, indexOfLastWithdrawal);
  const totalPages = Math.ceil(filteredWithdrawals.length / itemsPerPage);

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

  // Format date for display
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Get status style
  const getStatusStyle = (status) => {
    switch (status) {
      case "Approved":
        return { backgroundColor: "#dcfce7", color: "#15803d" };
      case "Rejected":
        return { backgroundColor: "#fee2e2", color: "#b91c1c" };
      case "Pending":
        return { backgroundColor: "#fef3c7", color: "#92400e" };
      default:
        return { backgroundColor: "#f3f4f6", color: "#374151" };
    }
  };

  return (
    <div className="withdrawals-dashboard">
      <div className="withdrawals-header">
        <h1>Withdrawal Management</h1>
        <p>Manage and monitor all user withdrawal requests</p>
      </div>
      
      <div className="withdrawals-controls">
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by user name or wallet address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filters-container">
          <div className="filter-group">
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="filter-select"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>
      
      <div className="withdrawals-stats">
        <div className="stat-card">
          <h3>Total Withdrawals</h3>
          <p className="stat-value">{withdraws.length}</p>
        </div>
        <div className="stat-card">
          <h3>Pending</h3>
          <p className="stat-value warning">{withdraws.filter(w => w.Status === "Pending").length}</p>
        </div>
        <div className="stat-card">
          <h3>Approved</h3>
          <p className="stat-value success">{withdraws.filter(w => w.Status === "Approved").length}</p>
        </div>
        <div className="stat-card">
          <h3>Total Amount</h3>
          <p className="stat-value">
            ${withdraws.reduce((sum, w) => sum + (parseFloat(w.amount) || 0), 0).toLocaleString()}
          </p>
        </div>
      </div>
      
      <div className="withdrawals-content">
        {filteredWithdrawals.length > 0 ? (
          <>
            <div className="withdrawals-table-container">
              <table className="withdrawals-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>User</th>
                    <th>Wallet Address</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentWithdrawals.map((withdraw, index) => (
                    <tr key={withdraw._id}>
                      <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                      <td>
                        <div className="user-info">
                          <div className="user-avatar">
                            {withdraw.userId?.firstName?.charAt(0)}{withdraw.userId?.lastName?.charAt(0)}
                          </div>
                          <div className="user-details">
                            <div className="user-name" title={`${withdraw.userId?.firstName} ${withdraw.userId?.lastName}`}>
                              {withdraw.userId?.firstName} {withdraw.userId?.lastName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="address-cell">{withdraw.withdrawalAddress}</td>
                      <td>${parseFloat(withdraw.amount || 0).toFixed(2)}</td>
                      <td>
                        <span className="status-badge" style={getStatusStyle(withdraw.Status)}>
                          {withdraw.Status}
                        </span>
                      </td>
                      <td>{formatDate(withdraw.createdAt)}</td>
                      <td>
                        <div className="action-buttons">
                          {withdraw.Status === "Pending" && (
                            <>
                              <button
                                className="action-btn approve-btn"
                                onClick={() => handleApproval(withdraw._id)}
                                title="Approve"
                              >
                                Approve
                              </button>
                              <button
                                className="action-btn reject-btn"
                                onClick={() => handleRejection(withdraw._id)}
                                title="Reject"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          <button
                            className="action-btn edit-btn"
                            onClick={() => {
                              setCurrentWithdrawal(withdraw);
                              setNewAddress(withdraw.withdrawalAddress);
                              setNewAmount(withdraw.amount);
                              setNewStatus(withdraw.Status);
                              setNewWithdrawnAt(withdraw.createdAt);
                              setIsEditPopupOpen(true);
                            }}
                            title="Edit"
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="action-btn delete-btn"
                            onClick={() => handleDelete(withdraw)}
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
                  {indexOfFirstWithdrawal + 1}-{Math.min(indexOfLastWithdrawal, filteredWithdrawals.length)} of {filteredWithdrawals.length}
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
          <div className="no-withdrawals">
            <h3>No withdrawals found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>

      {/* Edit Popup */}
      {isEditPopupOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Edit Withdrawal Details</h2>
              <button 
                className="modal-close" 
                onClick={() => setIsEditPopupOpen(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Wallet Address</label>
                <input
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Withdrawal Amount</label>
                <input
                  type="text"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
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
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <div className="form-group">
                <label>Withdrawal Date</label>
                <input
                  type="text"
                  value={newWithdrawnAt}
                  onChange={(e) => setNewWithdrawnAt(e.target.value)}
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
    </div>
  );
};

export default Withdrawals;