// src/components/Student/ClearanceRequest.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../Layout/Layout';
import { clearanceAPI, departmentAPI } from '../../api';

const ClearanceRequest = () => {
  const [departments, setDepartments] = useState([]);
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const response = await departmentAPI.getDepartments();
      if (response.success) {
        setDepartments(response.data || []);
      } else {
        setError(response.message || 'Failed to load departments');
      }
    } catch (err) {
      setError('Failed to load departments. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDepartmentToggle = (departmentId) => {
    setSelectedDepartments(prev =>
      prev.includes(departmentId)
        ? prev.filter(id => id !== departmentId)
        : [...prev, departmentId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedDepartments.length === 0) {
      setError('Please select at least one department');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      
      const requestData = {
        departmentIds: selectedDepartments,
        remarks: remarks.trim() || undefined
      };

      const response = await clearanceAPI.initiateRequest(requestData);
      
      if (response.success) {
        setSuccess('Clearance request submitted successfully!');
        setTimeout(() => {
          navigate('/student/dashboard');
        }, 2000);
      } else {
        setError(response.message || 'Failed to submit request');
      }
    } catch (err) {
      setError('Failed to submit request. Please try again.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.header}>
          <button 
            onClick={() => navigate('/student/dashboard')}
            style={styles.backButton}
          >
             Back to Dashboard
          </button>
          <h1 style={styles.title}>New Clearance Request</h1>
        </div>

        {error && (
          <div style={styles.error}>
            {error}
            <button onClick={() => setError('')} style={styles.closeError}>
              
            </button>
          </div>
        )}

        {success && (
          <div style={styles.success}>
            {success}
            <p>Redirecting to dashboard...</p>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Select Departments</h2>
            <p style={styles.sectionDescription}>
              Select all departments that need to clear you. Each department will review your request separately.
            </p>

            {loading ? (
              <div style={styles.loading}>
                <div style={styles.spinner}></div>
                <p>Loading departments...</p>
              </div>
            ) : departments.length === 0 ? (
              <div style={styles.noDepartments}>
                <p>No departments available. Please contact administrator.</p>
              </div>
            ) : (
              <div style={styles.departmentsGrid}>
                {departments.map((dept) => (
                  <div 
                    key={dept.id}
                    style={{
                      ...styles.departmentCard,
                      ...(selectedDepartments.includes(dept.id) ? styles.departmentSelected : {})
                    }}
                    onClick={() => handleDepartmentToggle(dept.id)}
                  >
                    <div style={styles.departmentCheckbox}>
                      {selectedDepartments.includes(dept.id) ? '' : ''}
                    </div>
                    <div style={styles.departmentInfo}>
                      <h4 style={styles.departmentName}>{dept.name}</h4>
                      <p style={styles.departmentDescription}>
                        {dept.description || 'Department clearance required'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div style={styles.selectedCount}>
              Selected: {selectedDepartments.length} department(s)
            </div>
          </div>

          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Additional Information</h2>
            <div style={styles.remarksGroup}>
              <label style={styles.label} htmlFor="remarks">
                Remarks (Optional)
              </label>
              <textarea
                id="remarks"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add any additional information for the departments..."
                rows={4}
                style={styles.textarea}
              />
              <p style={styles.helpText}>
                This information will be visible to all selected departments
              </p>
            </div>
          </div>

          <div style={styles.formActions}>
            <button
              type="button"
              onClick={() => navigate('/student/dashboard')}
              style={styles.cancelButton}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={styles.submitButton}
              disabled={submitting || selectedDepartments.length === 0}
            >
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto'
  },
  header: {
    marginBottom: '30px'
  },
  backButton: {
    background: 'none',
    border: 'none',
    color: '#1976d2',
    cursor: 'pointer',
    fontSize: '14px',
    padding: '5px 0',
    marginBottom: '10px'
  },
  title: {
    margin: 0,
    color: '#333',
    fontSize: '28px'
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
  closeError: {
    background: 'none',
    border: 'none',
    color: '#c62828',
    fontSize: '20px',
    cursor: 'pointer',
    padding: '0',
    width: '24px',
    height: '24px'
  },
  success: {
    background: '#e8f5e9',
    color: '#2e7d32',
    padding: '20px',
    borderRadius: '4px',
    marginBottom: '20px',
    textAlign: 'center'
  },
  form: {
    background: 'white',
    padding: '30px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  section: {
    marginBottom: '40px'
  },
  sectionTitle: {
    marginTop: 0,
    marginBottom: '10px',
    color: '#333',
    fontSize: '20px'
  },
  sectionDescription: {
    color: '#666',
    marginBottom: '20px',
    lineHeight: '1.5'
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
  noDepartments: {
    textAlign: 'center',
    padding: '40px',
    background: '#f8f9fa',
    borderRadius: '4px',
    color: '#666'
  },
  departmentsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '15px',
    marginBottom: '20px'
  },
  departmentCard: {
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    padding: '15px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'flex-start',
    transition: 'all 0.2s',
    ':hover': {
      borderColor: '#1976d2',
      backgroundColor: '#f5f9ff'
    }
  },
  departmentSelected: {
    borderColor: '#1976d2',
    backgroundColor: '#e3f2fd'
  },
  departmentCheckbox: {
    width: '20px',
    height: '20px',
    border: '2px solid #1976d2',
    borderRadius: '4px',
    marginRight: '15px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#1976d2',
    fontWeight: 'bold',
    fontSize: '14px',
    flexShrink: 0
  },
  departmentInfo: {
    flex: 1
  },
  departmentName: {
    margin: '0 0 5px 0',
    color: '#333',
    fontSize: '16px'
  },
  departmentDescription: {
    margin: 0,
    color: '#666',
    fontSize: '14px',
    lineHeight: '1.4'
  },
  selectedCount: {
    textAlign: 'center',
    color: '#666',
    fontSize: '14px',
    padding: '10px',
    background: '#f8f9fa',
    borderRadius: '4px'
  },
  remarksGroup: {
    marginBottom: '20px'
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: 'bold',
    color: '#333'
  },
  textarea: {
    width: '100%',
    padding: '12px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    fontFamily: 'inherit',
    resize: 'vertical'
  },
  helpText: {
    margin: '5px 0 0 0',
    color: '#666',
    fontSize: '12px'
  },
  formActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '15px',
    paddingTop: '20px',
    borderTop: '1px solid #e0e0e0'
  },
  cancelButton: {
    padding: '10px 20px',
    background: '#f8f9fa',
    border: '1px solid #dee2e6',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  submitButton: {
    padding: '10px 30px',
    background: '#1976d2',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 'bold'
  },
  submitButtonDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed'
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

export default ClearanceRequest;

