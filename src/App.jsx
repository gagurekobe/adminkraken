import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar/Sidebar';
import Dashboard from './components/Dashboard/Dashboard';
import DepositToUser from './components/DepostToUser/DepositToUser';
import TopNav from './components/TopNavigation/TopNav';
import ChangePassword from './components/Settings/ChangePassword';
import Profile from './components/Settings/Profile'; // Import the new Profile component
import UsersList from './components/Administrators/UsersList';
import TradePage from './components/TradeHistory/TradePage';
import Login from './pages/Login';
import TestToken from './components/TestToken'; // Import the test component
import './App.css';
import { disableReactDevTools} from '@fvilers/disable-react-devtools'
import AdminChatComponent from './components/ChatComponent/AdminChatComponent';
import DepositRequests from './components/DepositRequests/DepositRequests';
import Users from './components/Users/Users';
import Withdrawals from './components/WithdrawalHistory/Withdrawals'
import CryptoAddressManager from './components/CryptoAddress/CryptoAddressManager';
import IdentityManagement from './components/Identity/IdentityManagement';
import DepositHistory from './components/DepositHistory/DeposityHistory';
import Rewards from './components/Rewards/Rewards';
import DemoUserDeposit from './components/DemoUserDeposit/DemoUserDeposit';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

if (process.env.NODE_ENV === 'production') disableReactDevTools()

function App() {
  const [isSidebarVisible, setSidebarVisible] = useState(false);

  const toggleSidebar = () => {
    setSidebarVisible(!isSidebarVisible);
  };

  return (
    <Router>
      <div className="App">
        <ToastContainer 
          position="top-center"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          style={{ zIndex: 99999 }}
        />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/test-token" element={<TestToken />} /> {/* Add test route */}
          <Route path="/dashboard" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <Dashboard />
              </div>
            </>
          } />
          <Route path="/settings" element={<Navigate to="/settings/profile" replace />} />
          <Route path="/settings/profile" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <Profile />
              </div>
            </>
          } />
          <Route path="/settings/password" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <ChangePassword />
              </div>
            </>
          } />
          <Route path="/deposit" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <DepositToUser />
              </div>
            </>
          } />
          <Route path="/users-list" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <UsersList />
              </div>
            </>
          } />
          <Route path="/trades" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <TradePage />
              </div>
            </>
          } />
          <Route path="/chat" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <AdminChatComponent />
              </div>
            </>
          } />
          <Route path="/deposits" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <DepositRequests />
              </div>
            </>
          } />
          <Route path="/customers" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <Users />
              </div>
            </>
          } />
          <Route path="/withdrawals" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <Withdrawals />
              </div>
            </>
          } />
          <Route path="/manageaddress" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <CryptoAddressManager />
              </div>
            </>
          } />
          <Route path="/identity" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <IdentityManagement />
              </div>
            </>
          } />
          <Route path="/deposit-history" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <DepositHistory />
              </div>
            </>
          } />
          <Route path="/user-rewards" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <Rewards />
              </div>
            </>
          } />
          <Route path="/demo-user-deposit" element={
            <>
              <TopNav toggleSidebar={toggleSidebar} />
              <Sidebar 
                toggleSidebar={toggleSidebar} 
                isSidebarVisible={isSidebarVisible} 
              />
              <div className={`main-content ${isSidebarVisible ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
                <DemoUserDeposit />
              </div>
            </>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;