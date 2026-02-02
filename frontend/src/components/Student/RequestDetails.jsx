import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "../Layout/Layout";
import { clearanceAPI } from "../../api";

const RequestDetails = () => {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const navigate = useNavigate();

  const fetchRequestDetails = useCallback(async () => {
    try {
      setLoading(true);
      const response = await clearanceAPI.getMyRequests();
      if (response.success) {
        const foundRequest = response.data.find(req => req.id === id);
        if (foundRequest) {
          setRequest(foundRequest);
        } else {
          setError("Request not found");
        }
      } else {
        setError(response.message || "Failed to fetch request details");
      }
    } catch (err) {
      setError("Failed to fetch request details");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchRequestDetails();
    }
  }, [id, fetchRequestDetails]);

  // Auto-refresh every 30 seconds if request is pending
  useEffect(() => {
    if (!autoRefresh || !request) return;
    
    const overallStatus = getOverallStatus();
    if (overallStatus !== "pending") {
      setAutoRefresh(false);
      return;
    }
    
    const interval = setInterval(() => {
      fetchRequestDetails();
    }, 30000); // 30 seconds
    
    return () => clearInterval(interval);
  }, [autoRefresh, request, fetchRequestDetails]);

  const getStatusColor = (status) => {
    switch (status) {
      case "approved": return "#28a745";
      case "rejected": return "#dc3545";
      default: return "#ffc107";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "approved": return "";
      case "rejected": return "";
      default: return "";
    }
  };

  const getOverallStatus = () => {
    if (!request?.ClearanceDetails || request.ClearanceDetails.length === 0) {
      return "pending";
    }
    
    const allApproved = request.ClearanceDetails.every(detail => detail.status === "approved");
    const anyRejected = request.ClearanceDetails.some(detail => detail.status === "rejected");
    
    if (anyRejected) return "rejected";
    if (allApproved) return "approved";
    return "pending";
  };

  const getProgressValue = () => {
    if (!request?.ClearanceDetails || request.ClearanceDetails.length === 0) return 0;
    
    const approvedCount = request.ClearanceDetails.filter(detail => detail.status === "approved").length;
    return (approvedCount / request.ClearanceDetails.length) * 100;
  };

  const handleGenerateCertificate = async () => {
    try {
      const response = await clearanceAPI.generateCertificate(request.id);
      if (response.success) {
        alert("Certificate generated successfully!");
      } else {
        alert(response.message || "Failed to generate certificate");
      }
    } catch (err) {
      alert("Failed to generate certificate");
      console.error(err);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p>Loading request details...</p>
        </div>
      </Layout>
    );
  }

  if (error || !request) {
    return (
      <Layout>
        <div style={styles.container}>
          <button 
            onClick={() => navigate("/student/dashboard")}
            style={styles.backButton}
          >
             Back to Dashboard
          </button>
          <div style={styles.error}>
            {error || "Request not found"}
          </div>
        </div>
      </Layout>
    );
  }

  const overallStatus = getOverallStatus();
  const progress = getProgressValue();

  return (
    <Layout>
      <div style={styles.container}>
        <button 
          onClick={() => navigate("/student/dashboard")}
          style={styles.backButton}
        >
           Back to Dashboard
        </button>

        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Clearance Request Details</h1>
            <div style={styles.refreshControls}>
              <button 
                onClick={fetchRequestDetails}
                style={styles.refreshButton}
                disabled={loading}
              >
                {loading ? "Refreshing..." : " Refresh"}
              </button>
              <label style={styles.autoRefreshLabel}>
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  style={styles.checkbox}
                />
                Auto-refresh (30s)
              </label>
            </div>
          </div>
          <div style={{
            ...styles.statusBadge,
            backgroundColor: getStatusColor(overallStatus)
          }}>
            {overallStatus.toUpperCase()}
          </div>
        </div>

        <div style={styles.requestInfo}>
          <div style={styles.infoGrid}>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Request ID:</span>
              <span style={styles.infoValue}>{request.request_id}</span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Student Name:</span>
              <span style={styles.infoValue}>{request.student_name}</span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Student ID:</span>
              <span style={styles.infoValue}>{request.student_id}</span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Date Initiated:</span>
              <span style={styles.infoValue}>
                {new Date(request.date_initiated).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div style={styles.progressSection}>
            <div style={styles.progressHeader}>
              <span style={styles.progressLabel}>Overall Progress</span>
              <span style={styles.progressPercent}>{Math.round(progress)}%</span>
            </div>
            <div style={styles.progressBar}>
              <div 
                style={{
                  ...styles.progressFill,
                  width: `${progress}%`,
                  backgroundColor: getStatusColor(overallStatus)
                }}
              ></div>
            </div>
          </div>

          {overallStatus === "approved" && (
            <div style={styles.certificateSection}>
              <div style={styles.certificateAlert}>
                <p style={styles.certificateText}>
                  All departments have approved your clearance request!
                </p>
                <button 
                  onClick={handleGenerateCertificate}
                  style={styles.certificateButton}
                >
                   Generate Certificate
                </button>
              </div>
            </div>
          )}
        </div>

        <div style={styles.departmentsSection}>
          <h2 style={styles.sectionTitle}>Department Clearance Status</h2>
          
          <div style={styles.departmentsList}>
            {request.ClearanceDetails?.map((detail, index) => (
              <div key={detail.id} style={styles.departmentItem}>
                <div style={styles.departmentHeader}>
                  <span style={styles.departmentName}>{detail.department_name}</span>
                  <span style={{
                    ...styles.departmentStatus,
                    color: getStatusColor(detail.status)
                  }}>
                    {getStatusIcon(detail.status)} {detail.status.toUpperCase()}
                  </span>
                </div>
                
                {detail.remarks && (
                  <div style={styles.remarks}>
                    <strong>Remarks:</strong> {detail.remarks}
                  </div>
                )}

                {index < request.ClearanceDetails.length - 1 && (
                  <div style={styles.divider}></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

const styles = {
  container: {
    maxWidth: "800px",
    margin: "0 auto"
  },
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "400px"
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "4px solid #f3f3f3",
    borderTop: "4px solid #3498db",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
    marginBottom: "20px"
  },
  backButton: {
    background: "none",
    border: "none",
    color: "#1976d2",
    cursor: "pointer",
    fontSize: "14px",
    padding: "5px 0",
    marginBottom: "20px"
  },
  refreshControls: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    marginTop: "10px"
  },
  refreshButton: {
    padding: "5px 10px",
    background: "#1976d2",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "12px",
    display: "flex",
    alignItems: "center",
    gap: "5px"
  },
  autoRefreshLabel: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    fontSize: "12px",
    color: "#666"
  },
  checkbox: {
    margin: 0
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px"
  },
  title: {
    margin: 0,
    color: "#333",
    fontSize: "24px"
  },
  statusBadge: {
    padding: "6px 12px",
    borderRadius: "20px",
    color: "white",
    fontSize: "14px",
    fontWeight: "bold"
  },
  requestInfo: {
    background: "white",
    padding: "25px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    marginBottom: "30px"
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
    marginBottom: "25px"
  },
  infoItem: {
    display: "flex",
    flexDirection: "column"
  },
  infoLabel: {
    color: "#666",
    fontSize: "14px",
    marginBottom: "5px"
  },
  infoValue: {
    color: "#333",
    fontSize: "16px",
    fontWeight: "500"
  },
  progressSection: {
    marginBottom: "20px"
  },
  progressHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px"
  },
  progressLabel: {
    color: "#333",
    fontSize: "16px",
    fontWeight: "500"
  },
  progressPercent: {
    color: "#1976d2",
    fontSize: "16px",
    fontWeight: "bold"
  },
  progressBar: {
    height: "10px",
    background: "#e9ecef",
    borderRadius: "5px",
    overflow: "hidden"
  },
  progressFill: {
    height: "100%",
    transition: "width 0.3s ease"
  },
  certificateSection: {
    marginTop: "20px"
  },
  certificateAlert: {
    background: "#d4edda",
    border: "1px solid #c3e6cb",
    color: "#155724",
    padding: "15px",
    borderRadius: "4px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  certificateText: {
    margin: 0,
    fontSize: "14px"
  },
  certificateButton: {
    padding: "8px 16px",
    background: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },
  departmentsSection: {
    background: "white",
    padding: "25px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  sectionTitle: {
    marginTop: 0,
    marginBottom: "20px",
    color: "#333",
    fontSize: "20px"
  },
  departmentsList: {
    display: "flex",
    flexDirection: "column",
    gap: "15px"
  },
  departmentItem: {
    padding: "15px"
  },
  departmentHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px"
  },
  departmentName: {
    fontSize: "16px",
    fontWeight: "500",
    color: "#333"
  },
  departmentStatus: {
    fontSize: "14px",
    fontWeight: "bold"
  },
  remarks: {
    background: "#f8f9fa",
    padding: "10px",
    borderRadius: "4px",
    fontSize: "14px",
    color: "#666",
    lineHeight: "1.5"
  },
  divider: {
    height: "1px",
    background: "#e9ecef",
    margin: "15px 0"
  },
  error: {
    background: "#ffebee",
    color: "#c62828",
    padding: "20px",
    borderRadius: "4px",
    textAlign: "center",
    marginTop: "20px"
  }
};

// Add CSS animation
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.textContent = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
}

export default RequestDetails;

