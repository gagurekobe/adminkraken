import React, { useEffect, useState } from "react";
import "./DepositHistory.css";
import axios from "axios";
import config from "../../config";
import Swal from 'sweetalert2';
import { FaSearch, FaEdit, FaTrash } from "react-icons/fa";

const DepositHistory = () => {
  const [allDeposits, setAllDeposits] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isEditPopupOpen, setIsEditPopupOpen] = useState(false);
  const [newCryptoType, setNewCryptoType] = useState('');
  const [newDepositAmount, setNewDepositAmount] = useState();
  const [newEquivalent, setNewEquivalent] = useState();
  const [newDepositedAt, setNewDepositedAt] = useState();
  const [currentDeposit, setCurrentDeposit] = useState(null);

  const getImageUrl = (filename) => `${config.BACKEND_URL}/uploads/${filename}`;

  useEffect(() => {
    axios
      .get(`${config.BACKEND_URL}/api/deposits/deposit-history`, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
      })
      .then((res) => {
        const depositsWithDefaultStatus = res.data.map((deposit) => ({
          ...deposit,
          winOrLose: deposit.winOrLose || "Off",
        }));
        setAllDeposits(depositsWithDefaultStatus);
      })
      .catch((err) => { /* Error handling without console.log */ });
  }, []);

  // Filter deposits based on search term
  const filteredDeposits = allDeposits
    .sort((a, b) => new Date(b.depositedAt) - new Date(a.depositedAt))
    .filter(
      (deposit) =>
        (deposit.userId?.firstName && deposit.userId.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (deposit.userId?.lastName && deposit.userId.lastName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (deposit.cryptoType && deposit.cryptoType.toLowerCase().includes(searchTerm.toLowerCase()))
    );

  const totalPages = Math.ceil(filteredDeposits.length / itemsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const displayedDeposits = filteredDeposits.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatDate = (date) => {
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(date).toLocaleString(undefined, options);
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
            cryptoAmount: newDepositAmount,
            equivalentInUSD: newEquivalent,
            depositedAt: newDepositedAt,
          }),
        }
      );
  
      if (response.ok) {
        const updatedDeposits = allDeposits.map((deposit) =>
          deposit._id === currentDeposit._id
            ? {
                ...deposit,
                cryptoType: newCryptoType,
                cryptoAmount: newDepositAmount,
                equivalentInUSD: newEquivalent,
                depositedAt: newDepositedAt,
              }
            : deposit
        );
        setAllDeposits(updatedDeposits);
        setIsEditPopupOpen(false);
  
        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: 'Deposit edited successfully.',
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Error editing deposit!',
          timer: 3000,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      // Error handling without console.log
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Something went wrong while editing.',
        timer: 3000,
        showConfirmButton: false,
      });
    }
  };

  const handleDelete = async (deposit) => {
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
            `${config.BACKEND_URL}/api/deposits/delete/${deposit._id}`,
            {
              method: "DELETE",
            }
          );
  
          if (response.ok) {
            const updatedDeposits = allDeposits.filter(
              (item) => item._id !== deposit._id
            );
            setAllDeposits(updatedDeposits);
  
            await Swal.fire({
              icon: 'success',
              title: 'Deleted!',
              text: 'Deposit deleted successfully.',
              timer: 2000,
              showConfirmButton: false,
            });
          } else {
            await Swal.fire({
              icon: 'error',
              title: 'Error!',
              text: 'Failed to delete deposit.',
            });
          }
        } catch (error) {
          // Error handling without console.log
          await Swal.fire({
            icon: 'error',
            title: 'Error!',
            text: 'Something went wrong.',
          });
        }
      }
    });
  };

  // Calculate statistics
  const totalDeposits = filteredDeposits.length;
  const totalAmount = filteredDeposits.reduce((sum, deposit) => sum + (parseFloat(deposit.equivalentInUSD) || 0), 0);
  const averageAmount = totalDeposits > 0 ? totalAmount / totalDeposits : 0;

  return (
    <div className="deposit-history-dashboard">
      <div className="deposit-history-header">
        <h1>Deposit History</h1>
        <p>View and manage all user deposit transactions</p>
      </div>
      
      <div className="deposit-history-controls">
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
      </div>
      
      <div className="deposit-history-stats">
        <div className="stat-card">
          <h3>Total Deposits</h3>
          <p className="stat-value">{totalDeposits}</p>
        </div>
        <div className="stat-card">
          <h3>Total Amount</h3>
          <p className="stat-value success">${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
        <div className="stat-card">
          <h3>Average Deposit</h3>
          <p className="stat-value info">${averageAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
      </div>
      
      <div className="deposit-history-content">
        {filteredDeposits.length > 0 ? (
          <>
            <div className="deposit-history-table-container">
              <table className="deposit-history-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>User</th>
                    <th>Crypto Type</th>
                    <th>Amount</th>
                    <th>USD Equivalent</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedDeposits.map((deposit, index) => (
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
                      <td className="crypto-cell">{deposit.cryptoType}</td>
                      <td className="amount-cell">{deposit.cryptoAmount}</td>
                      <td className="usd-cell">${parseFloat(deposit.equivalentInUSD || 0).toFixed(2)}</td>
                      <td className="date-cell">{formatDate(deposit.depositedAt)}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-btn edit-btn"
                            onClick={() => {
                              setCurrentDeposit(deposit);
                              setNewCryptoType(deposit.cryptoType);
                              setNewDepositAmount(deposit.cryptoAmount);
                              setNewEquivalent(deposit.equivalentInUSD);
                              setNewDepositedAt(deposit.depositedAt);
                              setIsEditPopupOpen(true);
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
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={20}>20</option>
                </select>
                <span>
                  {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredDeposits.length)} of {filteredDeposits.length}
                </span>
              </div>
              
              <div className="pagination-controls">
                <button 
                  onClick={() => handlePageChange(1)} 
                  disabled={currentPage === 1}
                  className="pagination-btn"
                >
                  &laquo;
                </button>
                <button 
                  onClick={() => handlePageChange(currentPage - 1)} 
                  disabled={currentPage === 1}
                  className="pagination-btn"
                >
                  &lt;
                </button>
                <span className="pagination-pages">
                  Page {currentPage} of {totalPages}
                </span>
                <button 
                  onClick={() => handlePageChange(currentPage + 1)} 
                  disabled={currentPage === totalPages}
                  className="pagination-btn"
                >
                  &gt;
                </button>
                <button 
                  onClick={() => handlePageChange(totalPages)} 
                  disabled={currentPage === totalPages}
                  className="pagination-btn"
                >
                  &raquo;
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="no-deposits">
            <h3>No deposits found</h3>
            <p>Try adjusting your search criteria</p>
          </div>
        )}
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div className="image-modal" onClick={() => setSelectedImage(null)}>
          <img src={selectedImage} alt="Deposit Proof" />
        </div>
      )}

      {/* Edit Popup */}
      {isEditPopupOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Edit Deposit Details</h2>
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
                <label>Deposit Amount</label>
                <input
                  type="text"
                  value={newDepositAmount}
                  onChange={(e) => setNewDepositAmount(e.target.value)}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>USD Equivalent</label>
                <input
                  type="text"
                  value={newEquivalent}
                  onChange={(e) => setNewEquivalent(e.target.value)}
                  className="form-control"
                />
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

export default DepositHistory;