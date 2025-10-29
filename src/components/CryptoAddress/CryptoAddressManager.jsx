import { useState, useEffect } from "react";
import "./CryptoAddressManager.css";
import config from "../../config";
import Swal from 'sweetalert2';
import { FaPlus, FaEdit, FaTrash, FaTimes, FaSave, FaSearch } from "react-icons/fa";
import { showSuccess, showError, showWarning, showConfirm } from "../../utils/swalUtils";
import { isSuperAdmin } from "../../utils/roleUtils";

const CryptoAddressManager = () => {
  const [addresses, setAddresses] = useState([]);
  const [formData, setFormData] = useState({ id: null, cryptoType: "", cryptoName: "", address: "" });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  // Check if user is superadmin
  const userIsSuperAdmin = isSuperAdmin();

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${config.BACKEND_URL}/api/admin/alladdresses`);
      const data = await response.json();
      setAddresses(data);
    } catch (error) {
      showError('Failed to fetch crypto addresses', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Filter addresses based on search term
  const filteredAddresses = addresses.filter(address => 
    address.cryptoType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    address.cryptoName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    address.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = async () => {
    // Only superadmins can add addresses
    if (!userIsSuperAdmin) {
      showError("Access Denied", "Only superadmins can add crypto addresses.");
      return;
    }

    // Validation
    if (!formData.cryptoType || !formData.cryptoName || !formData.address) {
      showWarning('Validation Error', 'All fields are required');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${config.BACKEND_URL}/api/admin/add-address`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${sessionStorage.getItem('token')}`
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        showSuccess('Crypto address added successfully');
        fetchAddresses();
        setIsModalOpen(false);
        resetFormData();
      } else {
        const errorData = await response.json();
        showError('Error', errorData.message || 'Failed to add crypto address');
      }
    } catch (error) {
      showError('Error', 'Failed to add crypto address');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (id) => {
    // Only superadmins can edit addresses
    if (!userIsSuperAdmin) {
      showError("Access Denied", "Only superadmins can edit crypto addresses.");
      return;
    }

    // Validation
    if (!formData.cryptoType || !formData.cryptoName || !formData.address) {
      showWarning('Validation Error', 'All fields are required');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${config.BACKEND_URL}/api/admin/editaddress/${id}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${sessionStorage.getItem('token')}`
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        showSuccess('Crypto address updated successfully');
        fetchAddresses();
        setIsModalOpen(false);
        resetFormData();
      } else {
        const errorData = await response.json();
        showError('Error', errorData.message || 'Failed to update crypto address');
      }
    } catch (error) {
      showError('Error', 'Failed to update crypto address');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    // Only superadmins can delete addresses
    if (!userIsSuperAdmin) {
      showError("Access Denied", "Only superadmins can delete crypto addresses.");
      return;
    }

    const result = await showConfirm('Are you sure?', 'This action will permanently delete the crypto address!');

    if (result.isConfirmed) {
      try {
        setLoading(true);
        const response = await fetch(`${config.BACKEND_URL}/api/admin/deleteaddress/${id}`, {
          method: 'DELETE',
          headers: {
            "Authorization": `Bearer ${sessionStorage.getItem('token')}`
          }
        });

        if (response.ok) {
          showSuccess('Deleted!', 'The address has been deleted.');
          fetchAddresses();
        } else {
          const errorData = await response.json();
          showError('Error', errorData.message || 'Failed to delete crypto address');
        }
      } catch (error) {
        showError('Error', 'Failed to delete crypto address');
      } finally {
        setLoading(false);
      }
    }
  };

  const openModal = (address = null) => {
    // Only superadmins can open the modal for adding/editing
    if (!userIsSuperAdmin) {
      showError("Access Denied", "Only superadmins can manage crypto addresses.");
      return;
    }

    if (address) {
      setFormData({
        id: address._id,
        cryptoType: address.cryptoType,
        cryptoName: address.cryptoName,
        address: address.address,
      });
      setIsEditing(true);
    } else {
      resetFormData();
      setIsEditing(false);
    }
    setIsModalOpen(true);
  };

  const resetFormData = () => {
    setFormData({ id: null, cryptoType: "", cryptoName: "", address: "" });
  };

  // Pagination logic
  const indexOfLastAddress = currentPage * itemsPerPage;
  const indexOfFirstAddress = indexOfLastAddress - itemsPerPage;
  const currentAddresses = filteredAddresses.slice(indexOfFirstAddress, indexOfLastAddress);
  const totalPages = Math.ceil(filteredAddresses.length / itemsPerPage);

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

  // Calculate statistics
  const totalAddresses = filteredAddresses.length;

  return (
    <div className="crypto-address-dashboard">
      <div className="crypto-address-header">
        <h1>Manage Crypto Addresses</h1>
        <p>View and manage all cryptocurrency deposit addresses</p>
        {userIsSuperAdmin && (
          <button className="btn btn-primary" onClick={() => openModal()}>
            <FaPlus /> Add Address
          </button>
        )}
      </div>
      
      <div className="crypto-address-controls">
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by crypto type, name or address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>
      
      <div className="crypto-address-stats">
        <div className="stat-card">
          <h3>Total Addresses</h3>
          <p className="stat-value">{totalAddresses}</p>
        </div>
      </div>
      
      <div className="crypto-address-content">
        {loading ? (
          <div className="loading-state">
            <p>Loading crypto addresses...</p>
          </div>
        ) : filteredAddresses.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📭</div>
            <h3>No crypto addresses found</h3>
            <p>{searchTerm ? "Try a different search term" : "Click \"Add Address\" to create your first crypto address"}</p>
          </div>
        ) : (
          <>
            <div className="crypto-address-table-container">
              <table className="crypto-address-table">
                <thead>
                  <tr>
                    <th>Crypto Type</th>
                    <th>Crypto Name</th>
                    <th>Address</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentAddresses.map((address) => (
                    <tr key={address._id}>
                      <td>{address.cryptoType}</td>
                      <td>{address.cryptoName}</td>
                      <td className="address-cell">{address.address}</td>
                      <td>
                        <div className="action-buttons">
                          {userIsSuperAdmin ? (
                            <>
                              <button 
                                className="action-btn edit-btn" 
                                onClick={() => openModal(address)}
                                disabled={loading}
                                title="Edit"
                              >
                                <FaEdit />
                              </button>
                              <button 
                                className="action-btn delete-btn" 
                                onClick={() => handleDelete(address._id)}
                                disabled={loading}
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
                  {indexOfFirstAddress + 1}-{Math.min(indexOfLastAddress, filteredAddresses.length)} of {filteredAddresses.length}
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
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{isEditing ? "Edit Crypto Address" : "Add Crypto Address"}</h2>
              <button 
                className="modal-close" 
                onClick={() => setIsModalOpen(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Crypto Type</label>
                <input 
                  type="text" 
                  placeholder="Crypto Type e.g USDT" 
                  value={formData.cryptoType} 
                  onChange={(e) => setFormData({ ...formData, cryptoType: e.target.value })} 
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Crypto Name</label>
                <input 
                  type="text" 
                  placeholder="Crypto Name e.g USDT(TRC-20)" 
                  value={formData.cryptoName} 
                  onChange={(e) => setFormData({ ...formData, cryptoName: e.target.value })} 
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Address</label>
                <input 
                  type="text" 
                  placeholder="Crypto Address" 
                  value={formData.address} 
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })} 
                  className="form-control"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={() => setIsModalOpen(false)}
                disabled={loading}
              >
                <FaTimes /> Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={isEditing ? () => handleEdit(formData.id) : handleAdd}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span> {isEditing ? "Updating..." : "Saving..."}
                  </>
                ) : (
                  <>
                    <FaSave /> {isEditing ? "Update" : "Save"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CryptoAddressManager;