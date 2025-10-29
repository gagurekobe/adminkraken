import React, { useState, useEffect } from 'react';
import axios from 'axios';
import "./DemoUserDeposit.css";
import Swal from "sweetalert2";
import { FaSearch, FaCoins, FaDollarSign, FaUser } from "react-icons/fa";
import config from "../../config";
import { showSuccess, showError } from "../../utils/swalUtils";
import { isSuperAdmin } from "../../utils/roleUtils";

const DemoUserDeposit = () => {
  const [userSearch, setUserSearch] = useState('');
  const [cryptoType, setCryptoType] = useState('bitcoin'); // Default to BTC
  const [amount, setAmount] = useState('');
  const [usdAmount, setUsdAmount] = useState(0);
  const [cryptoRates, setCryptoRates] = useState({});
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  // Check if user is superadmin
  const userIsSuperAdmin = isSuperAdmin();
  
  // Fetch the crypto rates from CoinGecko API when component mounts
  useEffect(() => {
    const fetchCryptoRates = async () => {
      try {
        const response = await axios.get('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,tether,binancecoin&vs_currencies=usd');
        setCryptoRates(response.data);
      } catch (error) {
        showError("Failed to fetch crypto rates", error.message);
      }
    };

    fetchCryptoRates();
  }, []);

  // Update the USD equivalent when amount or cryptoType changes
  useEffect(() => {
    if (amount && cryptoRates) {
      let calculatedUsdAmount;
      const coinGeckoId = getCoinGeckoId(cryptoType);
      
      if (cryptoType === 'tether') {
        // For USDT, the equivalent is the same as the amount
        calculatedUsdAmount = parseFloat(amount);
      } else if (cryptoRates[coinGeckoId] && cryptoRates[coinGeckoId].usd) {
        // For other cryptos, use the exchange rate
        const rate = cryptoRates[coinGeckoId].usd;
        calculatedUsdAmount = amount * rate;
      } else {
        // Fallback if rate is not available
        calculatedUsdAmount = 0;
      }
      setUsdAmount(calculatedUsdAmount);
    }
  }, [amount, cryptoType, cryptoRates]);

  // Handle user search
  useEffect(() => {
    if (userSearch.length > 0) {
      setFilteredUsers(users.filter(user => 
        user.firstName.toLowerCase().includes(userSearch.toLowerCase()) ||
        user.lastName.toLowerCase().includes(userSearch.toLowerCase()) ||
        user.email.toLowerCase().includes(userSearch.toLowerCase())
      ));
    } else {
      setFilteredUsers([]);
    }
  }, [userSearch, users]);

  const handleSearchChange = (e) => {
    setUserSearch(e.target.value);
    // Reset selected user when user types in search box
    if (selectedUser) {
      setSelectedUser(null);
    }
  };

  const handleCryptoChange = (e) => {
    setCryptoType(e.target.value);
  };

  const handleAmountChange = (e) => {
    const value = e.target.value;
    if (!isNaN(value) && (value === '' || parseFloat(value) >= 0)) {
      setAmount(value);
    } else {
      showError("Invalid Amount", "Please enter a valid amount");
    }
  };

  const handleUserSelect = (user) => {
    setUserSearch(user._id); // Send user ID to backend
    setSelectedUser(user); // Store selected user object for display
    setFilteredUsers([]);
  };

  const handleSave = async () => {
    // Only superadmins can make deposits
    if (!userIsSuperAdmin) {
      showError("Access Denied", "Only superadmins can deposit funds to demo user accounts.");
      return;
    }

    if (!amount || amount <= 0) {
      showError('Invalid Amount', 'Please enter a valid amount');
      return;
    }
    if (!userSearch) {
      showError('Missing User', 'Please search for a user');
      return;
    }
  
    setLoading(true);
  
    try {
      const depositData = {
        userSearch, // This is now the user ID
        cryptoType,
        amount, 
        usdAmount, 
      };
  
      // Call backend to save deposit details
      const response = await axios.post(
        `${config.BACKEND_URL}/api/deposits/deposit-to-demo-user-account`,
        depositData,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${sessionStorage.getItem('token')}`
          },
        }
      );
  
      if (response.data.success) {
        showSuccess("Deposit Successful", "Deposit to demo user account successful");
        // Reset form
        setUserSearch('');
        setSelectedUser(null); // Reset selected user
        setAmount('');
        setUsdAmount(0);
      } else {
        showError("Deposit Failed", "Deposit failed! Please try again");
      }
    } catch (error) {
      showError("Connection Error", "Error connecting to the server!");
    } finally {
      setLoading(false);
    }
  };

  // Get crypto icon based on type
  const getCryptoIcon = (type) => {
    switch(type) {
      case 'bitcoin': return '₿';
      case 'ethereum': return 'Ξ';
      case 'tether': return '₮';
      case 'binancecoin': return 'BNB';
      default: return '₿';
    }
  };

  // Get crypto name based on type
  const getCryptoName = (type) => {
    switch(type) {
      case 'bitcoin': return 'Bitcoin (BTC)';
      case 'ethereum': return 'Ethereum (ETH)';
      case 'tether': return 'Tether (USDT)';
      case 'binancecoin': return 'Binance Coin (BNB)';
      default: return 'Bitcoin (BTC)';
    }
  };

  // Get CoinGecko ID for crypto type
  const getCoinGeckoId = (type) => {
    switch(type) {
      case 'bitcoin': return 'bitcoin';
      case 'ethereum': return 'ethereum';
      case 'tether': return 'tether';
      case 'binancecoin': return 'binancecoin';
      default: return 'bitcoin';
    }
  };

  return (
    <div className="demo-user-deposit-dashboard">
      <div className="demo-user-deposit-header">
        <h1>Deposit to Demo User Wallet</h1>
        <p>Add funds to a demo user's wallet for testing purposes</p>
      </div>
      
      {!userIsSuperAdmin ? (
        <div className="access-denied">
          <h3>Access Denied</h3>
          <p>Only superadmins can deposit funds to demo user accounts.</p>
        </div>
      ) : (
        <div className="demo-user-deposit-content">
          <div className="form-card">
            <div className="form-group">
              <label htmlFor="search-user">Search Demo User</label>
              <input
                type="text"
                id="search-user"
                value={selectedUser ? `${selectedUser.firstName} ${selectedUser.lastName}` : userSearch}
                onChange={handleSearchChange}
                placeholder="Search by name or email"
                className="form-control"
              />
              
              {filteredUsers.length > 0 && (
                <div className="user-suggestions">
                  {filteredUsers.map(user => (
                    <div 
                      key={user._id} 
                      className="user-suggestion-item"
                      onClick={() => handleUserSelect(user)}
                    >
                      <div className="user-suggestion-name">{user.firstName} {user.lastName}</div>
                      <div className="user-suggestion-email">{user.email}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="crypto-type">Select Crypto</label>
              <select
                id="crypto-type"
                value={cryptoType}
                onChange={handleCryptoChange}
                className="form-control"
              >
                <option value="bitcoin">Bitcoin (BTC)</option>
                <option value="ethereum">Ethereum (ETH)</option>
                <option value="tether">Tether (USDT)</option>
                <option value="binancecoin">Binance Coin (BNB)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="amount">Amount</label>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={handleAmountChange}
                placeholder="Enter amount"
                className="form-control"
              />
            </div>

            {usdAmount > 0 && (
              <div className="form-group">
                <label>Equivalent in USD</label>
                <div className="usd-equivalent">
                  <FaDollarSign className="usd-icon" />
                  <span className="usd-amount">{usdAmount.toFixed(2)}</span>
                </div>
              </div>
            )}

            <button 
              className="btn btn-primary" 
              onClick={handleSave} 
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Deposit to Demo Wallet'}
            </button>
          </div>
          
          <div className="info-card">
            <h3>Demo Wallet Information</h3>
            <div className="info-content">
              <p>This form allows you to deposit funds into a demo user's wallet for testing purposes.</p>
              <div className="feature-highlight">
                <div className="feature-icon">
                  <FaUser />
                </div>
                <div className="feature-text">
                  <h4>Demo Accounts</h4>
                  <p>These accounts are used for testing trading features without real funds.</p>
                </div>
              </div>
              <div className="crypto-info">
                <h4>Selected Crypto:</h4>
                <div className="crypto-details">
                  <span className="crypto-symbol-large">{getCryptoIcon(cryptoType)}</span>
                  <span className="crypto-name">{getCryptoName(cryptoType)}</span>
                </div>
              </div>
              <div className="instructions">
                <h4>Instructions:</h4>
                <ul>
                  <li>Search for the demo user by name or email</li>
                  <li>Select the cryptocurrency type</li>
                  <li>Enter the amount to deposit</li>
                  <li>Review the USD equivalent</li>
                  <li>Click "Deposit to Demo Wallet" to complete</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DemoUserDeposit;