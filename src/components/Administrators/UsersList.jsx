import React, { useState, useEffect } from "react";
import "./UsersList.css";
import Swal from "sweetalert2";
import config from "../../config";
import { FaSearch, FaEye, FaTrash, FaPlus, FaKey } from "react-icons/fa";
import { showSuccess, showError } from "../../utils/swalUtils";
import { isSuperAdmin } from "../../utils/roleUtils";

const UsersList = () => {
  const [users, setUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]); // Store all users for filtering
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [userToResetPassword, setUserToResetPassword] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [addingUser, setAddingUser] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [newUserData, setNewUserData] = useState({
    firstName: "",
    lastName: "",
    username: "",
    password: "",
    role: "",
  });

  // Check if user is superadmin
  const userIsSuperAdmin = isSuperAdmin();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = () => {
    fetch(`${config.BACKEND_URL}/api/admin/allAdminUsers`, {
      headers: {
        'Authorization': `Bearer ${sessionStorage.getItem('token')}`
      }
    })
      .then((response) => {
        if (!response.ok) {
          if (response.status === 403) {
            throw new Error("Access forbidden. You don't have permission to view this resource.");
          } else {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
        }
        return response.json();
      })
      .then((data) => {
        // Ensure data is an array
        if (Array.isArray(data)) {
          setUsers(data);
          setAllUsers(data); // Store all users for filtering
        } else {
          setUsers([]); // Set to empty array as fallback
          setAllUsers([]); // Set to empty array as fallback
        }
      })
      .catch((error) => {
        // Set users to empty array to prevent mapping errors
        setUsers([]);
        setAllUsers([]);
        showError("Failed to load users", error.message);
      });
  };

  // Handle search as user types - now searches by name and username
  const handleSearch = (query) => {
    setSearchQuery(query);
    
    if (query.trim() === "") {
      setUsers(allUsers);
    } else {
      const filteredUsers = allUsers.filter((user) =>
        user.username.toLowerCase().includes(query.toLowerCase()) ||
        user.firstName.toLowerCase().includes(query.toLowerCase()) ||
        user.lastName.toLowerCase().includes(query.toLowerCase()) ||
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(query.toLowerCase())
      );
      setUsers(filteredUsers);
    }
  };

  const openUserModal = (user) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const closeUserModal = () => {
    setShowUserModal(false);
    setSelectedUser(null);
  };

  const openAddUserModal = () => {
    // Only superadmins can add users
    if (!userIsSuperAdmin) {
      showError("Access Denied", "Only superadmins can add users.");
      return;
    }
    setShowAddUserModal(true);
  };

  const closeAddUserModal = () => {
    setShowAddUserModal(false);
    setNewUserData({
      firstName: "",
      lastName: "",
      username: "",
      email: "",
      password: "",
      role: "",
    });
  };

  const openResetPasswordModal = (user) => {
    // Only superadmins can reset passwords
    if (!userIsSuperAdmin) {
      showError("Access Denied", "Only superadmins can reset passwords.");
      return;
    }
    setUserToResetPassword(user);
    setShowResetPasswordModal(true);
  };

  const closeResetPasswordModal = () => {
    setShowResetPasswordModal(false);
    setUserToResetPassword(null);
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleNewUserChange = (e) => {
    const { name, value } = e.target;
    setNewUserData((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleAddUser = () => {
    // Only superadmins can add users
    if (!userIsSuperAdmin) {
      showError("Access Denied", "Only superadmins can add users.");
      return;
    }

    setAddingUser(true);
    
    fetch(`${config.BACKEND_URL}/api/admin/addUser`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${sessionStorage.getItem('token')}`
      },
      body: JSON.stringify(newUserData),
    })
      .then((response) => {
        if (!response.ok) {
          if (response.status === 403) {
            throw new Error("Access forbidden. You don't have permission to add users.");
          } else {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
        }
        return response.json();
      })
      .then((data) => {
        showSuccess("User added successfully!");
        closeAddUserModal();
        setSearchQuery("");  // Reset search
        fetchUsers();        // Refresh full user list from backend
      })
      .catch((error) => {
        showError("Error adding user", error.message);
      })
      .finally(() => {
        setAddingUser(false);
      });
  };

  const handleResetPassword = () => {
    // Only superadmins can reset passwords
    if (!userIsSuperAdmin) {
      showError("Access Denied", "Only superadmins can reset passwords.");
      return;
    }

    if (newPassword !== confirmPassword) {
      showError("Password Error", "Passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      showError("Password Error", "Password must be at least 6 characters long");
      return;
    }

    setResettingPassword(true);

    fetch(`${config.BACKEND_URL}/api/admin/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${sessionStorage.getItem('token')}`
      },
      body: JSON.stringify({
        adminId: userToResetPassword._id,
        newPassword: newPassword
      }),
    })
      .then((response) => {
        if (!response.ok) {
          if (response.status === 403) {
            throw new Error("Access forbidden. You don't have permission to reset passwords.");
          } else {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
        }
        return response.json();
      })
      .then((data) => {
        showSuccess("Password reset successfully!");
        closeResetPasswordModal();
      })
      .catch((error) => {
        showError("Error resetting password", error.message);
      })
      .finally(() => {
        setResettingPassword(false);
      });
  };

  const confirmDeleteUser = (user) => {
    // Only superadmins can delete users
    if (!userIsSuperAdmin) {
      showError("Access Denied", "Only superadmins can delete users.");
      return;
    }

    Swal.fire({
      title: "Are you sure?",
      text: `You are about to delete ${user.username}. This action cannot be undone!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        fetch(`${config.BACKEND_URL}/api/admin/deleteUser/${user._id}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${sessionStorage.getItem('token')}`
          }
        })
          .then((response) => {
            if (response.ok) {
              setUsers(users.filter((u) => u._id !== user._id));
              setAllUsers(allUsers.filter((u) => u._id !== user._id)); // Also update allUsers
              showSuccess("User deleted successfully!");
            } else {
              if (response.status === 403) {
                throw new Error("Access forbidden. You don't have permission to delete users.");
              } else {
                throw new Error(`HTTP error! status: ${response.status}`);
              }
            }
          })
          .catch((error) => {
            showError("Error deleting user", error.message);
          });
      }
    });
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Administrator Management</h1>
        <p>Manage admin users and their permissions</p>
        {userIsSuperAdmin && (
          <button className="btn btn-primary" onClick={openAddUserModal}>
            <FaPlus /> Add New User
          </button>
        )}
      </div>
      
      <div className="admin-controls">
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search users by name or username..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="search-input"
          />
          {/* Removed search button */}
        </div>
      </div>

      <div className="admin-content">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Username</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user._id}</td>
                <td>{user.firstName} {user.lastName}</td>
                <td>{user.username}</td>
                <td>
                  <span className={`role-badge ${user.role}`}>
                    {user.role}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="action-btn view-btn"
                      onClick={() => openUserModal(user)}
                      title="View Details"
                    >
                      <FaEye />
                    </button>
                    {userIsSuperAdmin && (
                      <>
                        <button
                          className="action-btn reset-password-btn"
                          onClick={() => openResetPasswordModal(user)}
                          title="Reset Password"
                        >
                          <FaKey />
                        </button>
                        <button
                          className="action-btn delete-btn"
                          onClick={() => confirmDeleteUser(user)}
                          title="Delete User"
                        >
                          <FaTrash />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* View/Edit User Modal */}
      {showUserModal && selectedUser && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Admin Details</h2>
              <button className="modal-close" onClick={closeUserModal}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="user-detail">
                <strong>ID:</strong>
                <span>{selectedUser._id}</span>
              </div>
              <div className="user-detail">
                <strong>First Name:</strong>
                <span>{selectedUser.firstName}</span>
              </div>
              <div className="user-detail">
                <strong>Last Name:</strong>
                <span>{selectedUser.lastName}</span>
              </div>
              <div className="user-detail">
                <strong>Username:</strong>
                <span>{selectedUser.username}</span>
              </div>
              <div className="user-detail">
                <strong>Role:</strong>
                <span className={`role-badge ${selectedUser.role}`}>
                  {selectedUser.role}
                </span>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeUserModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Add New User Modal */}
      {showAddUserModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Add New User</h2>
              <button className="modal-close" onClick={closeAddUserModal}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>First Name</label>
                <input
                  type="text"
                  name="firstName"
                  placeholder="First Name"
                  value={newUserData.firstName}
                  onChange={handleNewUserChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  placeholder="Last Name"
                  value={newUserData.lastName}
                  onChange={handleNewUserChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select
                  name="role"
                  value={newUserData.role}
                  onChange={handleNewUserChange}
                  required
                >
                  <option value="">Select Role</option>
                  <option value="superadmin">Super Admin</option>
                  <option value="admin">Admin</option>
                  <option value="support">Support</option>
                </select>
              </div>
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  name="username"
                  placeholder="Username"
                  value={newUserData.username}
                  onChange={handleNewUserChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={newUserData.password}
                  onChange={handleNewUserChange}
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeAddUserModal} disabled={addingUser}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleAddUser} disabled={addingUser}>
                {addingUser ? (
                  <>
                    <span className="spinner"></span> Adding...
                  </>
                ) : (
                  "Add User"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetPasswordModal && userToResetPassword && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Reset Password</h2>
              <button className="modal-close" onClick={closeResetPasswordModal}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="user-detail">
                <strong>User:</strong>
                <span>{userToResetPassword.firstName} {userToResetPassword.lastName} ({userToResetPassword.username})</span>
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <small className="form-hint">Password must be at least 6 characters long</small>
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeResetPasswordModal} disabled={resettingPassword}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleResetPassword} disabled={resettingPassword}>
                {resettingPassword ? (
                  <>
                    <span className="spinner"></span> Resetting...
                  </>
                ) : (
                    "Reset Password"
                  )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersList;