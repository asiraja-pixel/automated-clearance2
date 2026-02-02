// src/components/Student/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../Layout/Layout';
import { clearanceAPI } from '../../api';

const StudentDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await clearanceAPI.getMyRequests();
      if (response.success) {
        setRequests(response.data || []);
      } else {
        setError(response.message || 'Failed to load requests');
      }
    } catch (err) {
      setError('Failed to load requests. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return '#28a745';
      case 'rejected': return '#dc3545';
      default: return '#ffc107';
    }
  };

  const getOverallStatus = (request) => {
    if (!request.ClearanceDetails || request.ClearanceDetails.length === 0) {
      return 'pending';
    }
    
    const allApproved = request.ClearanceDetails.every(d => d.status === 'approved');
    const anyRejected = request.ClearanceDetails.some(d => d.status === 'rejected');
    
    if (anyRejected) return 'rejected';
    if (allApproved) return 'approved';
    return 'pending';
  };

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Student Dashboard</h1>
          <button 
            onClick={() => navigate('/student/request')}
            style={styles.newRequestButton}
          >
            + New Clearance Request
          </button>
        </div>

        {error && (
          <div style={styles.error}>
            {error}
            <button onClick={fetchRequests} style={styles.retryButton}>
              Retry
            </button>
          </div>
        )}

        <div style={styles.stats}>
          <div style={styles.statCard}>
            <div style={styles.statNumber}>{requests.length}</div>
            <div style={styles.statLabel}>Total Requests</div>
          </div>
          <div style={styles.statCard}>
            <div style={{...styles.statNumber, color: '#28a745'}}>
              {requests.filter(r => getOverallStatus(r) === 'approved').length}
            </div>
            <div style={styles.statLabel}>Approved</div>
          </div>
          <div style={styles.statCard}>
            <div style={{...styles.statNumber, color: '#ffc107'}}>
              {requests.filter(r => getOverallStatus(r) === 'pending').length}
            </div>
            <div style={styles.statLabel}>Pending</div>
          </div>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>My Clearance Requests</h2>
          
          {loading ? (
            <div style={styles.loading}>
              <div style={styles.spinner}></div>
              <p>Loading requests...</p>
            </div>
          ) : requests.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}></div>
              <h3>No clearance requests yet</h3>
              <p>Start by creating your first clearance request</p>
              <button 
                onClick={() => navigate('/student/request')}
                style={styles.emptyButton}
              >
                Create First Request
              </button>
            </div>
          ) : (
            <div style={styles.requestsGrid}>
              {requests.map((request) => {
                const overallStatus = getOverallStatus(request);
                return (
                  <div key={request.id} style={styles.requestCard}>
                    <div style={styles.cardHeader}>
                      <h3 style={styles.requestId}>{request.request_id}</h3>
                      <span style={{
                        ...styles.statusBadge,
                        backgroundColor: getStatusColor(overallStatus)
                      }}>
                        {overallStatus.toUpperCase()}
                      </span>
                    </div>
                    
                    <div style={styles.cardDetails}>
                      <div style={styles.detail}>
                        <span style={styles.detailLabel}>Student:</span>
                        <span>{request.student_name}</span>
                      </div>
                      <div style={styles.detail}>
                        <span style={styles.detailLabel}>Date:</span>
                        <span>{new Date(request.date_initiated).toLocaleDateString()}</span>
                      </div>
                      <div style={styles.detail}>
                        <span style={styles.detailLabel}>Departments:</span>
                        <span>{request.ClearanceDetails?.length || 0}</span>
                      </div>
                    </div>

                    <div style={styles.cardActions}>
                      <button 
                        onClick={() => navigate(`/student/requests/${request.id}`)}
                        style={styles.viewButton}
                      >
                        View Details
                      </button>
                      {overallStatus === 'approved' && (
                        <button 
                          onClick={() => clearanceAPI.generateCertificate(request.id)}
                          style={styles.certificateButton}
                        >
                          Get Certificate
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px'
  },
  title: {
    margin: 0,
    color: '#333'
  },
  newRequestButton: {
    padding: '10px 20px',
    background: '#1976d2',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 'bold'
  },
  error: {
    background: '#ffebee',
    color: '#c62828',
    padding: '15px',
    borderRadius: '4px',
    marginBottom: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  retryButton: {
    padding: '5px 15px',
    background: '#c62828',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  stats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '40px'
  },
  statCard: {
    background: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    textAlign: 'center'
  },
  statNumber: {
    fontSize: '36px',
    fontWeight: 'bold',
    marginBottom: '5px'
  },
  statLabel: {
    color: '#666',
    fontSize: '14px'
  },
  section: {
    background: 'white',
    padding: '30px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  sectionTitle: {
    marginTop: 0,
    marginBottom: '20px',
    color: '#333'
  },
  loading: {
    textAlign: 'center',
    padding: '40px'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #3498db',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    margin: '0 auto 20px'
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px'
  },
  emptyIcon: {
    fontSize: '48px',
    marginBottom: '20px'
  },
  emptyButton: {
    padding: '10px 20px',
    background: '#1976d2',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    marginTop: '20px'
  },
  requestsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px'
  },
  requestCard: {
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '20px',
    transition: 'transform 0.2s',
    ':hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
    }
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px'
  },
  requestId: {
    margin: 0,
    fontSize: '16px',
    color: '#333'
  },
  statusBadge: {
    padding: '4px 8px',
    borderRadius: '4px',
    color: 'white',
    fontSize: '12px',
    fontWeight: 'bold'
  },
  cardDetails: {
    marginBottom: '20px'
  },
  detail: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '8px',
    fontSize: '14px'
  },
  detailLabel: {
    color: '#666',
    fontWeight: 'bold'
  },
  cardActions: {
    display: 'flex',
    gap: '10px'
  },
  viewButton: {
    flex: 1,
    padding: '8px 16px',
    background: '#f8f9fa',
    border: '1px solid #dee2e6',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  certificateButton: {
    flex: 1,
    padding: '8px 16px',
    background: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
  }
};

// Add CSS animation
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
}

export default StudentDashboard;



