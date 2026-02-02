// src/components/Layout/Navbar.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return '#dc3545';
      case 'staff': return '#0d6efd';
      case 'student': return '#198754';
      default: return '#6c757d';
    }
  };

  return (
    <nav style={styles.navbar}>
      <div style={styles.navLeft}>
        <h2 style={styles.logo}>Clearance System</h2>
      </div>
      
      <div style={styles.navRight}>
        {user && (
          <>
            <div style={styles.userInfo}>
              <div style={{
                ...styles.avatar,
                backgroundColor: getRoleColor(user.role)
              }}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={styles.userName}>{user.name}</div>
                <div style={styles.userRole}>{user.role}</div>
              </div>
            </div>
            <button onClick={handleLogout} style={styles.logoutButton}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

const styles = {
  navbar: {
    background: '#fff',
    padding: '0 20px',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000
  },
  navLeft: {
    display: 'flex',
    alignItems: 'center'
  },
  logo: {
    margin: 0,
    color: '#1976d2',
    fontSize: '20px'
  },
  navRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  avatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '16px'
  },
  userName: {
    fontSize: '14px',
    fontWeight: 'bold'
  },
  userRole: {
    fontSize: '12px',
    color: '#666',
    textTransform: 'capitalize'
  },
  logoutButton: {
    padding: '6px 16px',
    background: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
  }
};

export default Navbar;
