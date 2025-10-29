import React, { useEffect, useState } from "react";
import "./IdentityManagement.css";
import axios from "axios";
import config from "../../config";
import Swal from "sweetalert2";
import { FaSearch, FaEdit, FaTrash, FaEye } from "react-icons/fa";
import { showSuccess, showError, showConfirm } from "../../utils/swalUtils";
import { isSuperAdmin } from "../../utils/roleUtils";

// Reusable ImageWithLoader component for showing spinner before image loads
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

const IdentityManagement = () => {
  const [identities, setIdentities] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [newDocumentName, setNewDocumentName] = useState("");
  const [newDocumentNumber, setNewDocumentNumber] = useState("");
  const [newDocumentType, setNewDocumentType] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [currentIdentity, setCurrentIdentity] = useState(null);
  const [newIdentifiedAt, setNewIdentifiedAt] = useState("");
  const [newIdentityUpdatedAt, setNewIdentityUpdatedAt] = useState("");
  const [isEditPopupOpen, setIsEditPopupOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  // Check if user is superadmin
  const userIsSuperAdmin = isSuperAdmin();

  const getImageUrl = (fileId) => `${config.BACKEND_URL}/api/image/${fileId}`;

  useEffect(() => {
    fetchIdentities();
  }, []);

  const fetchIdentities = async () => {
    try {
      const response = await axios.get(`${config.BACKEND_URL}/api/identity/all-identity-requests`, {
        headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
      });
      const sortedIdentities = response.data.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      setIdentities(sortedIdentities);
    } catch (err) {
      showError("Error", "Failed to fetch identity requests: " + (err.response?.data?.message || err.message));
    }
  };

  // Filter identities based on search and filters
  const filteredIdentities = identities.filter(identity => {
    const matchesSearch = 
      (identity.userId?.firstName && identity.userId.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (identity.userId?.lastName && identity.userId.lastName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (identity.documentType && identity.documentType.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (identity.realName && identity.realName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === "All" || identity.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleApprove = async (identityId) => {
    // Only superadmins can approve identities
    if (!userIsSuperAdmin) {
      showError("Access Denied", "Only superadmins can approve identities.");
      return;
    }

    const result = await showConfirm("Approve identity?", "Are you sure you want to approve this identity?");

    if (result.isConfirmed) {
      try {
        const response = await axios.put(
          `${config.BACKEND_URL}/api/identity/approve/${identityId}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            },
          }
        );
        
        if (response.status === 200) {
          // Refresh the identities list to ensure UI is in sync with database
          await fetchIdentities();
          showSuccess("Approved!", "The identity has been approved.");
        } else {
          showError("Error", "Failed to approve identity: " + response.data?.message || "Unknown error");
        }
      } catch (error) {
        showError("Error", "Something went wrong while approving the identity: " + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleReject = async (identityId) => {
    // Only superadmins can reject identities
    if (!userIsSuperAdmin) {
      showError("Access Denied", "Only superadmins can reject identities.");
      return;
    }

    const result = await showConfirm("Reject identity?", "Are you sure you want to reject this identity?");

    if (result.isConfirmed) {
      try {
        const response = await axios.put(
          `${config.BACKEND_URL}/api/identity/reject/${identityId}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            },
          }
        );
        
        if (response.status === 200) {
          // Refresh the identities list to ensure UI is in sync with database
          await fetchIdentities();
          showSuccess("Rejected", "The identity has been rejected.");
        } else {
          showError("Error", "Failed to reject identity: " + response.data?.message || "Unknown error");
        }
      } catch (error) {
        showError("Error", "Something went wrong while rejecting the identity: " + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleEdit = async () => {
    // Only superadmins can edit identities
    if (!userIsSuperAdmin) {
      showError("Access Denied", "Only superadmins can edit identities.");
      return;
    }

    try {
      const response = await fetch(
        `${config.BACKEND_URL}/api/identity/edit/${currentIdentity._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            documentType: newDocumentType,
            realName: newDocumentName,
            documentNumber: newDocumentNumber,
            status: newStatus,
            createdAt: newIdentifiedAt,
            updatedAt: newIdentityUpdatedAt,
          }),
        }
      );

      if (response.ok) {
        const updatedIdentity = identities.map((identity) =>
          identity._id === currentIdentity._id
            ? {
                ...identity,
                documentType: newDocumentType,
                realName: newDocumentName,
                documentNumber: newDocumentNumber,
                status: newStatus,
                createdAt: newIdentifiedAt,
                updatedAt: newIdentityUpdatedAt,
              }
            : identity
        );
        setIdentities(updatedIdentity);
        setIsEditPopupOpen(false);

        showSuccess("Success", "Identity request edited successfully.");
      } else {
        showError("Error", "Error editing Identity request");
      }
    } catch (error) {
      showError("Error", "Something went wrong while editing.");
    }
  };

  const handleDelete = async (identity) => {
    // Only superadmins can delete identities
    if (!userIsSuperAdmin) {
      showError("Access Denied", "Only superadmins can delete identities.");
      return;
    }

    const result = await showConfirm("Are you sure?", "This action cannot be undone!");

    if (result.isConfirmed) {
      try {
        const response = await fetch(
          `${config.BACKEND_URL}/api/identity/delete/${identity._id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            },
          }
        );

        if (response.ok) {
          const updatedIdentity = identities.filter(
            (item) => item._id !== identity._id
          );
          setIdentities(updatedIdentity);

          showSuccess("Deleted!", "Identity request deleted successfully.");
        } else {
          showError("Error!", "Failed to delete Identity request.");
        }
      } catch (error) {
        showError("Error!", "Something went wrong.");
      }
    }
  };

  // Pagination logic
  const indexOfLastIdentity = currentPage * itemsPerPage;
  const indexOfFirstIdentity = indexOfLastIdentity - itemsPerPage;
  const currentIdentities = filteredIdentities.slice(indexOfFirstIdentity, indexOfLastIdentity);
  const totalPages = Math.ceil(filteredIdentities.length / itemsPerPage);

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
      case "Verified":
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
  const totalIdentities = filteredIdentities.length;
  const pendingIdentities = filteredIdentities.filter(i => i.status === "Pending").length;
  const verifiedIdentities = filteredIdentities.filter(i => i.status === "Verified").length;

  return (
    <div className="identity-management-dashboard">
      <div className="identity-management-header">
        <h1>Identity Management</h1>
        <p>Manage and review all user identity verification requests</p>
      </div>
      
      <div className="identity-management-controls">
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by user name or document type..."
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
  
            <option value="Verified">Verified</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>
      
      <div className="identity-management-stats">
        <div className="stat-card">
          <h3>Total Requests</h3>
          <p className="stat-value">{totalIdentities}</p>
        </div>
        <div className="stat-card">
          <h3>Pending</h3>
          <p className="stat-value warning">{pendingIdentities}</p>
        </div>
        <div className="stat-card">
          <h3>Verified</h3>
          <p className="stat-value success">{verifiedIdentities}</p>
        </div>
      </div>
      
      <div className="identity-management-content">
        {filteredIdentities.length > 0 ? (
          <>
            <div className="identity-management-table-container">
              <table className="identity-management-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>User</th>
                    <th>Document Type</th>
                    <th>Document Name</th>
                    <th>Document Number</th>
                    <th>Front Image</th>
                    <th>Back Image</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentIdentities.map((identity, index) => (
                    <tr key={identity._id}>
                      <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                      <td>
                        <div className="user-info">
                          <div className="user-avatar">
                            {identity.userId?.firstName?.charAt(0)}{identity.userId?.lastName?.charAt(0)}
                          </div>
                          <div className="user-details">
                            <div className="user-name" title={`${identity.userId?.firstName} ${identity.userId?.lastName}`}>
                              {identity.userId?.firstName} {identity.userId?.lastName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{identity.documentType}</td>
                      <td>{identity.realName}</td>
                      <td>{identity.documentNumber}</td>
                      <td>
                        {identity.frontImage ? (
                          <button
                            className="action-btn view-btn"
                            onClick={() => setSelectedImage(getImageUrl(identity.frontImage))}
                            title="View Front Image"
                          >
                            <FaEye />
                          </button>
                        ) : (
                          "N/A"
                        )}
                      </td>
                      <td>
                        {identity.backImage ? (
                          <button
                            className="action-btn view-btn"
                            onClick={() => setSelectedImage(getImageUrl(identity.backImage))}
                            title="View Back Image"
                          >
                            <FaEye />
                          </button>
                        ) : (
                          "N/A"
                        )}
                      </td>
                      <td>
                        <span className="status-badge" style={getStatusStyle(identity.status)}>
                          {identity.status}
                        </span>
                      </td>
                      <td>{formatDate(identity.createdAt)}</td>
                      <td>
                        <div className="action-buttons">
                          {identity.status === "Pending" && userIsSuperAdmin && (
                            <>
                              <button
                                className="action-btn approve-btn"
                                onClick={() => handleApprove(identity._id)}
                                title="Approve"
                              >
                                Approve
                              </button>
                              <button
                                className="action-btn reject-btn"
                                onClick={() => handleReject(identity._id)}
                                title="Reject"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {userIsSuperAdmin ? (
                            <>
                              <button
                                className="action-btn edit-btn"
                                onClick={() => {
                                  setCurrentIdentity(identity);
                                  setNewDocumentType(identity.documentType);
                                  setNewDocumentName(identity.realName);
                                  setNewDocumentNumber(identity.documentNumber);
                                  setNewStatus(identity.status);
                                  setNewIdentifiedAt(identity.createdAt);
                                  setNewIdentityUpdatedAt(identity.updatedAt);
                                  setIsEditPopupOpen(true);
                                }}
                                title="Edit"
                              >
                                <FaEdit />
                              </button>
                              <button
                                className="action-btn delete-btn"
                                onClick={() => handleDelete(identity)}
                                title="Delete"
                              >
                                <FaTrash />
                              </button>
                            </>
                          ) : (
                            <span className="no-permission">No permission</span>
                          )}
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
                  {indexOfFirstIdentity + 1}-{Math.min(indexOfLastIdentity, filteredIdentities.length)} of {filteredIdentities.length}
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
          <div className="no-identities">
            <h3>No identity requests found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>

      {selectedImage && (
        <div className="image-modal" onClick={() => setSelectedImage(null)}>
          <ImageWithLoader src={selectedImage} alt="Identity Document" />
        </div>
      )}

      {/* Edit Popup */}
      {isEditPopupOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Edit Identity Request</h2>
              <button 
                className="modal-close" 
                onClick={() => setIsEditPopupOpen(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Document Type</label>
                <input
                  type="text"
                  value={newDocumentType}
                  onChange={(e) => setNewDocumentType(e.target.value)}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Document Name</label>
                <input
                  type="text"
                  value={newDocumentName}
                  onChange={(e) => setNewDocumentName(e.target.value)}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Document Number</label>
                <input
                  type="text"
                  value={newDocumentNumber}
                  onChange={(e) => setNewDocumentNumber(e.target.value)}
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
                  <option value="Verified">Verified</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <div className="form-group">
                <label>Identified At</label>
                <input
                  type="text"
                  value={newIdentifiedAt}
                  onChange={(e) => setNewIdentifiedAt(e.target.value)}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Updated At</label>
                <input
                  type="text"
                  value={newIdentityUpdatedAt}
                  onChange={(e) => setNewIdentityUpdatedAt(e.target.value)}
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

export default IdentityManagement;