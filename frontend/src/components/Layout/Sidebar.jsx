// src/components/Layout/Sidebar.jsx
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const studentMenu = [
    { text: 'Dashboard', path: '/student/dashboard', icon: '' },
    { text: 'New Request', path: '/student/request', icon: '' },
    { text: 'My Requests', path: '/student/requests', icon: '' }
  ];

  const staffMenu = [
    { text: 'Dashboard', path: '/staff/dashboard', icon: '' },
    { text: 'Pending Approvals', path: '/staff/approvals', icon: '' }
  ];

  const adminMenu = [
    { text: 'Dashboard', path: '/admin/dashboard', icon: '' },
    { text: 'User Management', path: '/admin/users', icon: '' },
    { text: 'Departments', path: '/admin/departments', icon: '' }
  ];

  const getMenu = () => {
    switch (user?.role) {
      case 'admin': return adminMenu;
      case 'staff': return staffMenu;
      case 'student': return studentMenu;
      default: return [];
    }
  };

  const menuItems = getMenu();

  return (
    <aside style={styles.sidebar}>
      <div style={styles.sidebarHeader}>
        <h3 style={styles.sidebarTitle}>Menu</h3>
      </div>
      <nav style={styles.nav}>
        {menuItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              ...styles.navItem,
              ...(location.pathname === item.path ? styles.navItemActive : {})
            }}
          >
            <span style={styles.navIcon}>{item.icon}</span>
            <span>{item.text}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

const styles = {
  sidebar: {
    width: '250px',
    background: '#f8f9fa',
    borderRight: '1px solid #dee2e6',
    position: 'fixed',
    top: '60px',
    left: 0,
    bottom: 0,
    overflowY: 'auto'
  },
  sidebarHeader: {
    padding: '20px',
    borderBottom: '1px solid #dee2e6'
  },
  sidebarTitle: {
    margin: 0,
    fontSize: '18px',
    color: '#333'
  },
  nav: {
    padding: '10px 0'
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    width: '100%',
    padding: '12px 20px',
    background: 'transparent',
    border: 'none',
    textAlign: 'left',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.3s',
    color: '#495057'
  },
  navItemActive: {
    background: '#e3f2fd',
    color: '#1976d2',
    borderLeft: '4px solid #1976d2'
  },
  navIcon: {
    fontSize: '18px'
  }
};

export default Sidebar;


