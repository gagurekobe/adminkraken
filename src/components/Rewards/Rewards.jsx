import React, { useEffect, useState } from "react";
import axios from "axios";
import config from "../../config";
import Swal from 'sweetalert2';
import { FaSearch, FaEdit, FaTrash } from "react-icons/fa";
import "./Rewards.css";

const Rewards = () => {
  const [allRewards, setAllRewards] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isEditPopupOpen, setIsEditPopupOpen] = useState(false);

    const [newCryptoType, setNewCryptoType] = useState('');
    const [newDepositAmount, setNewDepositAmount] = useState();
    const [newEquivalent, setNewEquivalent] = useState();
    const [newRewardAmount, setNewRewardAmount] = useState();
    const [newDepositedAt, setNewDepositedAt] = useState();
    const [newAddress, setNewAddress] = useState('');
    const [currentDeposit, setCurrentDeposit] = useState(null);

  useEffect(() => {
    axios
      .get(`${config.BACKEND_URL}/api/rewards/allrewards`)
      .then((res) => {
        const rewardsWithDefaultStatus = res.data.map((reward) => ({
          ...reward,
        }));
        setAllRewards(rewardsWithDefaultStatus);
      })
      .catch((err) => { /* Error handling without console.log */ });
  }, []);
  

const filteredRewards = [...allRewards]
  .sort((a, b) => new Date(b.rechargedAt) - new Date(a.rechargedAt))
  .filter(
    (reward) =>
    (reward.userId?.firstName && reward.userId.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (reward.userId?.lastName && reward.userId.lastName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (reward.cryptoType && reward.cryptoType.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredRewards.length / itemsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const displayedRewards = filteredRewards.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );


  const handleEdit = async () => {
    try {
      const response = await fetch(
        `${config.BACKEND_URL}/api/rewards/edit/${currentDeposit._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            cryptoType: newCryptoType,
            walletAddress:newAddress,
            amountRecharged: newDepositAmount,
            equivalentInUSDT: newEquivalent,
            rewardAmount:newRewardAmount,
            rechargedAt: newDepositedAt,
          }),
        }
      );
  
      if (response.ok) {
        const updatedDeposits = allRewards.map((deposit) =>
          deposit._id === currentDeposit._id
            ? {
                ...deposit,
                cryptoType: newCryptoType,
            walletAddress:newAddress,
            amountRecharged: newDepositAmount,
            equivalentInUSDT: newEquivalent,
            rewardAmount:newRewardAmount,
            rechargedAt: newDepositedAt,
              }
            : deposit
        );
        setAllRewards(updatedDeposits);
        setIsEditPopupOpen(false);
  
        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: 'Reward edited successfully.',
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Error editing reward!',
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

  const handleDelete = async (reward) => {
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
            `${config.BACKEND_URL}/api/rewards/delete/${reward._id}`,
            {
              method: "DELETE",
            }
          );
  
          if (response.ok) {
            const updatedReward = allRewards.filter(
              (item) => item._id !== reward._id
            );
            setAllRewards(updatedReward);
  
            await Swal.fire({
              icon: 'success',
              title: 'Deleted!',
              text: 'Reward deleted successfully.',
              timer: 2000,
              showConfirmButton: false,
            });
          } else {
            await Swal.fire({
              icon: 'error',
              title: 'Error!',
              text: 'Failed to delete Reward.',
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
  const totalRewards = filteredRewards.length;
  const totalRewardAmount = filteredRewards.reduce((sum, reward) => sum + (parseFloat(reward.rewardAmount) || 0), 0);

  return (
    <div className="rewards-dashboard">
      <div className="rewards-header">
        <h1>Deposit Rewards</h1>
        <p>Manage and track all user deposit rewards</p>
      </div>
      
      <div className="rewards-controls">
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
      
      <div className="rewards-stats">
        <div className="stat-card">
          <h3>Total Rewards</h3>
          <p className="stat-value">{totalRewards}</p>
        </div>
        <div className="stat-card">
          <h3>Total Reward Amount</h3>
          <p className="stat-value success">${totalRewardAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
      </div>
      
      <div className="rewards-content">
        {filteredRewards.length > 0 ? (
          <>
            <div className="rewards-table-container">
              <table className="rewards-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>User</th>
                    <th>Crypto Type</th>
                    <th>Amount Deposited</th>
                    <th>USD Equivalent</th>
                    <th>Reward Amount</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedRewards.map((reward, index) => (
                    <tr key={reward._id}>
                      <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                      <td>
                        <div className="user-info">
                          <div className="user-avatar">
                            {reward.userId?.firstName?.charAt(0)}{reward.userId?.lastName?.charAt(0)}
                          </div>
                          <div className="user-details">
                            <div className="user-name" title={`${reward.userId?.firstName} ${reward.userId?.lastName}`}>
                              {reward.userId?.firstName} {reward.userId?.lastName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{reward.cryptoType}</td>
                      <td>{reward.amountRecharged}</td>
                      <td>{reward.equivalentInUSDT}</td>
                      <td className="reward-amount">${reward.rewardAmount}</td>
                      <td>{new Date(reward.rechargedAt).toLocaleString()}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-btn edit-btn"
                            onClick={() => {
                              setCurrentDeposit(reward);
                              setNewCryptoType(reward.cryptoType);
                              setNewAddress(reward.walletAddress)
                              setNewDepositAmount(reward.amountRecharged);
                              setNewEquivalent(reward.equivalentInUSDT);
                              setNewRewardAmount(reward.rewardAmount)
                              setNewDepositedAt(reward.rechargedAt);
                              setIsEditPopupOpen(true);
                            }}
                            title="Edit"
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="action-btn delete-btn"
                            onClick={() => handleDelete(reward)}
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
                  {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredRewards.length)} of {filteredRewards.length}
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
          <div className="no-rewards">
            <h3>No rewards found</h3>
            <p>Try adjusting your search criteria</p>
          </div>
        )}
      </div>

        {/* Edit Popup */}
        {isEditPopupOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Edit Reward Details</h2>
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
                <label>Wallet Address</label>
                <input
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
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
                <label>Reward Amount</label>
                <input
                  type="text"
                  value={newRewardAmount}
                  onChange={(e) => setNewRewardAmount(e.target.value)}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Deposited At</label>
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

export default Rewards;