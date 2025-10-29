import React from 'react';
import Sidebar from '../components/Sidebar';
import Dashboard from '../components/Dashboard';
import UserManagement from '../components/UserManagement';
import Settings from '../components/Settings';

const AdminDashboard = () => {
  return (
    <div>
      <Sidebar />
      <div className="main-content">
        <Dashboard />
        <UserManagement />
        <Settings />
      </div>
    </div>
  );
};

export default AdminDashboard;
