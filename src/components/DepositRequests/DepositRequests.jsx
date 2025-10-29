import React, { useEffect, useState } from "react";
import "./DepositAdmin.css";
import axios from "axios";
import config from "../../config";
import Swal from "sweetalert2";
import { FaSearch, FaEdit, FaTrash, FaEye } from "react-icons/fa";

// Loader + Image component
const ImageWithLoader = ({ src, alt }) => {
  const [loading, setLoading] = useState(true);

  return (
    <>
      {loading && (
        <div className="loader-container">
          <div className="spinner"></div>
        </div>
      )}
      <img
        src={src}
        alt={alt}
        style={loading ? { display: "none" } : { display: "block" }}
        onLoad={() => setLoading(false)}
        onError={() => setLoading(false)}
      />
    </>
  );
};

const DepositRequests = () => {
  const [deposits, setDeposits] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [newCryptoType, setNewCryptoType] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [currentDeposit, setCurrentDeposit] = useState(null);
  const [newDepositedAt, setNewDepositedAt] = useState("");
  const [isEditPopupOpen, setIsEditPopupOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const getImageUrl = (fileId) =>
    `${config.BACKEND_URL}/api/deposit-image/${fileId}`;

  useEffect(() => {
    fetchDeposits();
  }, []);

  const fetchDeposits = () => {
    axios
      .get(`${config.BACKEND_URL}/api/deposits/alldeposits`, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
      })
      .then((res) => {
        // Sort deposits by date (latest first)
        const sortedDeposits = res.data.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setDeposits(sortedDeposits);
      })
      .catch((err) => { /* Error handling without console.log */ });
  };

  // Filter deposits based on search and filters
  const filteredDeposits = deposits.filter(deposit => {
    const matchesSearch = 
      (deposit.userId?.firstName && deposit.userId.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (deposit.userId?.lastName && deposit.userId.lastName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (deposit.cryptoType && deposit.cryptoType.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === "All" || deposit.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleApprove = async (depositId) => {
    const result = await Swal.fire({
      title: "Approve deposit?",
      text: "Are you sure you want to approve this deposit?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, approve it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await axios.put(
          `${config.BACKEND_URL}/api/deposits/approve/${depositId}`,
          {},
          {
            headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
          }
        );
        setDeposits((prevDeposits) =>
          [...prevDeposits
            .map((deposit) =>
              deposit._id === depositId
                ? { ...deposit, status: "Approved" }
                : deposit
            )
          ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) // re-sort after updating
        );
        Swal.fire("Approved!", "The deposit has been approved.", "success");
      } catch (error) {
        // Error handling without console.log
        Swal.fire(
          "Error",
          "Something went wrong while approving the deposit.",
          "error"
        );
      }
    }
  };

  const handleReject = async (depositId) => {
    const result = await Swal.fire({
      title: "Reject deposit?",
      text: "Are you sure you want to reject this deposit?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, reject it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await axios.put(
          `${config.BACKEND_URL}/api/deposits/reject/${depositId}`,
          {},
          {
            headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
          }
        );
        setDeposits((prevDeposits) =>
          [...prevDeposits
            .map((deposit) =>
              deposit._id === depositId
                ? { ...deposit, status: "Rejected" }
                : deposit
            )
          ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) // re-sort after updating
        );
        Swal.fire("Rejected", "The deposit has been rejected.", "success");
      } catch (error) {
        // Error handling without console.log
        Swal.fire(
          "Error",
          "Something went wrong while rejecting the deposit.",
          "error"
        );
      }
    }
  };

  const handleEdit = async () => {
    try {
      const response = await fetch(
        `${config.BACKEND_URL}/api/deposits/edit/${currentDeposit._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            cryptoType: newCryptoType,
            amount: newAmount,
            status: newStatus,
            createdAt: newDepositedAt,
          }),
        }
      );

      if (response.ok) {
        const updatedDeposits = deposits.map((deposit) =>
          deposit._id === currentDeposit._id
            ? {
                ...deposit,
                cryptoType: newCryptoType,
                amount: newAmount,
                status: newStatus,
                createdAt: newDepositedAt,
              }
            : deposit
        );
        setDeposits(updatedDeposits);
        setIsEditPopupOpen(false);

        Swal.fire({
          icon: "success",
          title: "Success",
          text: "Deposit edited successfully.",
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Error editing deposit!",
          timer: 3000,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      // Error handling without console.log
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Something went wrong while editing.",
        timer: 3000,
        showConfirmButton: false,
      });
    }
  };

  const handleDelete = async (deposit) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await fetch(
            `${config.BACKEND_URL}/api/deposits/delete-user-deposit/${deposit._id}`,
            {
              method: "DELETE",
            }
          );

          if (response.ok) {
            const updatedDeposits = deposits.filter(
              (item) => item._id !== deposit._id
            );
            setDeposits(updatedDeposits);

            await Swal.fire({
              icon: "success",
              title: "Deleted!",
              text: "Deposit deleted successfully.",
              timer: 2000,
              showConfirmButton: false,
            });
          } else {
            await Swal.fire({
              icon: "error",
              title: "Error!",
              text: "Failed to delete deposit.",
            });
          }
        } catch (error) {
          // Error handling without console.log
          await Swal.fire({
            icon: "error",
            title: "Error!",
            text: "Something went wrong.",
          });
        }
      }
    });
  };

  // Pagination logic
  const indexOfLastDeposit = currentPage * itemsPerPage;
  const indexOfFirstDeposit = indexOfLastDeposit - itemsPerPage;
  const currentDeposits = filteredDeposits.slice(indexOfFirstDeposit, indexOfLastDeposit);
  const totalPages = Math.ceil(filteredDeposits.length / itemsPerPage);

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

  // Calculate statistics
  const totalDeposits = filteredDeposits.length;
  const pendingDeposits = filteredDeposits.filter(d => d.status === "Pending").length;
  const approvedDeposits = filteredDeposits.filter(d => d.status === "Approved").length;

  return (
    <div className="deposit-requests-dashboard">
      <div className="deposit-requests-header">
        <h1>Deposit Requests</h1>
        <p>Manage and review all user deposit requests</p>
      </div>
      
      <div className="deposit-requests-controls">
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by user name or crypto type..."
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
      
      <div className="deposit-requests-stats">
        <div className="stat-card">
          <h3>Total Requests</h3>
          <p className="stat-value">{totalDeposits}</p>
        </div>
        <div className="stat-card">
          <h3>Pending</h3>
          <p className="stat-value warning">{pendingDeposits}</p>
        </div>
        <div className="stat-card">
          <h3>Approved</h3>
          <p className="stat-value success">{approvedDeposits}</p>
        </div>
      </div>
      
      <div className="deposit-requests-content">
        {filteredDeposits.length > 0 ? (
          <>
            <div className="deposit-requests-table-container">
              <table className="deposit-requests-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>User</th>
                    <th>Crypto Type</th>
                    <th>Amount</th>
                    <th>Proof</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentDeposits.map((deposit, index) => (
                    <tr key={deposit._id}>
                      <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                      <td>
                        <div className="user-info">
                          <div className="user-avatar">
                            {deposit.userId?.firstName?.charAt(0)}{deposit.userId?.lastName?.charAt(0)}
                          </div>
                          <div className="user-details">
                            <div className="user-name" title={`${deposit.userId?.firstName} ${deposit.userId?.lastName}`}>
                              {deposit.userId?.firstName} {deposit.userId?.lastName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{deposit.cryptoType}</td>
                      <td>{deposit.amount}</td>
                      <td>
                        <button
                          className="action-btn view-btn"
                          onClick={() => setSelectedImage(getImageUrl(deposit.proofOfDeposit))}
                          title="View Proof"
                        >
                          <FaEye />
                        </button>
                      </td>
                      <td>
                        <span className="status-badge" style={getStatusStyle(deposit.status)}>
                          {deposit.status}
                        </span>
                      </td>
                      <td>{formatDate(deposit.createdAt)}</td>
                      <td>
                        <div className="action-buttons">
                          {deposit.status === "Pending" && (
                            <>
                              <button
                                className="action-btn approve-btn"
                                onClick={() => handleApprove(deposit._id)}
                                title="Approve"
                              >
                                Approve
                              </button>
                              <button
                                className="action-btn reject-btn"
                                onClick={() => handleReject(deposit._id)}
                                title="Reject"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          <button
                            className="action-btn edit-btn"
                            onClick={() => {
                              setCurrentDeposit(deposit);
                              setNewCryptoType(deposit.cryptoType);
                              setNewAmount(deposit.amount);
                              setNewStatus(deposit.status);
                              setNewDepositedAt(deposit.createdAt);
                              setIsEditPopupOpen(true);
                              setSelectedImage(getImageUrl(deposit.proofOfDeposit));
                            }}
                            title="Edit"
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="action-btn delete-btn"
                            onClick={() => handleDelete(deposit)}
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
                  {indexOfFirstDeposit + 1}-{Math.min(indexOfLastDeposit, filteredDeposits.length)} of {filteredDeposits.length}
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
          <div className="no-deposits">
            <h3>No deposit requests found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>

      {selectedImage && (
        <div className="image-modal" onClick={() => setSelectedImage(null)}>
          <ImageWithLoader src={selectedImage} alt="Deposit Proof" />
        </div>
      )}

      {/* Edit Popup */}
      {isEditPopupOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Edit Deposit Request</h2>
              <button 
                className="modal-close" 
                onClick={() => setIsEditPopupOpen(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Crypto Type</label>
                <input
                  type="text"
                  value={newCryptoType}
                  onChange={(e) => setNewCryptoType(e.target.value)}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Amount</label>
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
                <label>Deposit Date</label>
                <input
                  type="text"
                  value={newDepositedAt}
                  onChange={(e) => setNewDepositedAt(e.target.value)}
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

export default DepositRequests;