import React, { useEffect, useState } from "react";
import "./Users.css";
import axios from "axios";
import config from "../../config";
import Swal from "sweetalert2";
import { FaEdit, FaTrash, FaSearch } from "react-icons/fa";

const Users = () => {
  const [allUsers, setAllUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [editUser, setEditUser] = useState(null);
  const [showEditPopup, setShowEditPopup] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
  const [approvedUsers, setApprovedUsers] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${config.BACKEND_URL}/api/auth/allUsers`, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
      });
      
      const usersWithDefaultStatus = response.data.map((user) => ({
        ...user,
        winOrLose: typeof user.winLose === "string" ? user.winLose : "Off",
      }));

      setAllUsers(usersWithDefaultStatus);
    } catch (err) {
      console.error("Error fetching users:", err);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to fetch users. Please try again.',
        confirmButtonText: 'Okay'
      });
    } finally {
      setLoading(false);
    }
  };

  // Filter users based on search term
  const filteredUsers = allUsers.filter(
    (user) =>
      (user.firstName && user.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.lastName && user.lastName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const displayedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleToggleOnlineStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === "Off" ? "On" : "Off";
    try {
      const response = await axios.put(
        `${config.BACKEND_URL}/api/admin/update-switch/${userId}`,
        { winOrLose: newStatus },
        {
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${sessionStorage.getItem("token")}`
          },
        }
      );
      setAllUsers((prevUsers) =>
        prevUsers.map((user) =>
          user._id === userId ? { ...user, winOrLose: newStatus } : user
        )
      );
      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: `User status updated to ${newStatus}`,
        confirmButtonText: 'Okay'
      });
    } catch (error) {
      console.error(
        "Error updating Win/Lose status:",
        error.response?.data || error.message || error
      );
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to update user status: ' + (error.response?.data?.message || error.message || 'Unknown error'),
        confirmButtonText: 'Okay'
      });
    }
  };

  const handleEdit = (user) => {
    setEditUser(user);
    setShowEditPopup(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    setSaving(true);

    axios
      .put(`${config.BACKEND_URL}/api/auth/users/${editUser._id}`, editUser, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
      })
      .then((res) => {
        setAllUsers(
          allUsers.map((user) => (user._id === res.data._id ? res.data : user))
        );
        setShowEditPopup(false);

        Swal.fire({
          icon: 'success',
          title: 'User Updated!',
          text: 'The user has been successfully updated.',
          confirmButtonText: 'Okay',
        });
      })
      .catch((err) => {
        console.error(err);

        Swal.fire({
          icon: 'error',
          title: 'Error!',
          text: 'Something went wrong while updating the user. Please try again.',
          confirmButtonText: 'Okay',
        });
      })
      .finally(() => {
        setSaving(false);
      });
  };

  const handleDelete = async (user) => {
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
            `${config.BACKEND_URL}/api/auth/users/${user._id}`,
            {
              method: "DELETE",
            }
          );

          if (response.ok) {
            const updatedUsers = allUsers.filter((u) => u._id !== user._id);
            setAllUsers(updatedUsers);
            setIsDeletePopupOpen(false);
            Swal.fire({
              icon: 'success',
              title: 'Success',
              text: 'User deleted successfully.',
              confirmButtonText: 'Okay'
            });
          } else {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Error deleting User',
              confirmButtonText: 'Okay'
            });
          }
        } catch (error) {
          console.error("Error deleting User:", error);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Something went wrong.',
            confirmButtonText: 'Okay'
          });
        }
      }
    });
  };

  // Calculate statistics
  const totalUsers = allUsers.length;
  const verifiedUsers = allUsers.filter(user => user.status === 'verified').length;
  const pendingUsers = allUsers.filter(user => user.status === 'pending').length;

  return (
    <div className="users-dashboard">
      <div className="users-header">
        <h1>Users Management</h1>
        <p>Manage and monitor all platform users</p>
      </div>
      
      <div className="users-controls">
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>
      
      <div className="users-stats">
        <div className="stat-card">
          <h3>Total Users</h3>
          <p className="stat-value">{totalUsers}</p>
        </div>
        <div className="stat-card">
          <h3>Verified</h3>
          <p className="stat-value success">{verifiedUsers}</p>
        </div>
        <div className="stat-card">
          <h3>Pending</h3>
          <p className="stat-value warning">{pendingUsers}</p>
        </div>
      </div>
      
      <div className="users-content">
        {loading ? (
          <div className="loading-state">
            <p>Loading users...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="empty-state">
            <div className="icon">👥</div>
            <h3>No users found</h3>
            <p>{searchTerm ? "Try a different search term" : "No users available in the system"}</p>
          </div>
        ) : (
          <>
            <div className="users-table-container">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>User</th>
                    <th>ID</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Balance</th>
                    <th>Win/Lose</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedUsers.map((user, index) => (
                    <tr key={user._id}>
                      <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                      <td>
                        <div className="user-info">
                          <div className="user-avatar">
                            {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                          </div>
                          <div className="user-details">
                            <div className="user-name" title={`${user.firstName} ${user.lastName}`}>
                              {user.firstName} {user.lastName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{user._id}</td>
                      <td>{user.email}</td>
                      <td>{user.phoneNumber}</td>
                      <td>
                        <span className={`status-badge ${user.status?.toLowerCase()}`}>
                          {user.status || "N/A"}
                        </span>
                      </td>
                      <td>${user.balance?.toFixed(2) || "0.00"}</td>
                      <td>
                        <label className="switch">
                          <input
                            type="checkbox"
                            checked={user.winOrLose === "On"}
                            onChange={() =>
                              handleToggleOnlineStatus(user._id, user.winOrLose)
                            }
                          />
                          <span className="slider"></span>
                        </label>
                        <span className="status-text">{user.winOrLose}</span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-btn edit-btn"
                            onClick={() => handleEdit(user)}
                            title="Edit"
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="action-btn delete-btn"
                            onClick={() => {
                              setUserToDelete(user);
                              handleDelete(user);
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
                  {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredUsers.length)} of {filteredUsers.length}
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
        )}
      </div>
      
      {showEditPopup && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Edit User</h2>
              <button 
                className="modal-close" 
                onClick={() => setShowEditPopup(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="modal-body">
              <div className="form-group">
                <label>First Name</label>
                <input
                  type="text"
                  value={editUser.firstName}
                  onChange={(e) =>
                    setEditUser({ ...editUser, firstName: e.target.value })
                  }
                  placeholder="First Name"
                  required
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input
                  type="text"
                  value={editUser.lastName}
                  onChange={(e) =>
                    setEditUser({ ...editUser, lastName: e.target.value })
                  }
                  placeholder="Last Name"
                  required
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={editUser.email}
                  onChange={(e) =>
                    setEditUser({ ...editUser, email: e.target.value })
                  }
                  placeholder="Email"
                  required
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  value={editUser.phoneNumber}
                  onChange={(e) =>
                    setEditUser({ ...editUser, phoneNumber: e.target.value })
                  }
                  placeholder="Phone Number"
                  required
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Balance</label>
                <input
                  type="number"
                  value={editUser.balance}
                  onChange={(e) =>
                    setEditUser({ ...editUser, balance: e.target.value })
                  }
                  placeholder="Balance"
                  required
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Identity Status</label>
                <input
                  type="text"
                  value={editUser.status}
                  onChange={(e) =>
                    setEditUser({ ...editUser, status: e.target.value })
                  }
                  placeholder="Identity Status"
                  required
                  className="form-control"
                />
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowEditPopup(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className={`btn btn-primary ${saving ? 'loading' : ''}`}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;