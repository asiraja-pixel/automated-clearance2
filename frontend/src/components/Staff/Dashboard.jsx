import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../Layout/Layout";
import { clearanceAPI } from "../../api";

const StaffDashboard = () => {
  const [pendingRequests, setPendingRequests] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await clearanceAPI.getPendingRequests();
      
      if (response.success) {
        const requests = response.data || [];
        setPendingRequests(requests);
        
        // Calculate stats
        const total = requests.length;
        let pending = 0;
        let approved = 0;
        
        requests.forEach(request => {
          if (request.ClearanceDetails) {
            const hasPending = request.ClearanceDetails.some(d => d.status === "pending");
            const allApproved = request.ClearanceDetails.every(d => d.status === "approved");
            
            if (hasPending) pending++;
            if (allApproved) approved++;
          }
        });
        
        setStats({ total, pending, approved });
      } else {
        setError(response.message || "Failed to load data");
      }
    } catch (err) {
      setError("Failed to load data. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "approved": return "#28a745";
      case "rejected": return "#dc3545";
      default: return "#ffc107";
    }
  };

  const getOverallStatus = (request) => {
    if (!request.ClearanceDetails || request.ClearanceDetails.length === 0) {
      return "pending";
    }
    
    const allApproved = request.ClearanceDetails.every(detail => detail.status === "approved");
    const anyRejected = request.ClearanceDetails.some(detail => detail.status === "rejected");
    
    if (anyRejected) return "rejected";
    if (allApproved) return "approved";
    return "pending";
  };

  const getPendingDepartments = (request) => {
    if (!request.ClearanceDetails) return 0;
    return request.ClearanceDetails.filter(d => d.status === "pending").length;
  };

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Staff Dashboard</h1>
          <button
            onClick={fetchData}
            style={styles.refreshButton}
            disabled={loading}
          >
            {loading ? "Refreshing..." : " Refresh"}
          </button>
        </div>

        {error && (
          <div style={styles.error}>
            {error}
            <button onClick={() => setError("")} style={styles.closeError}>
              
            </button>
          </div>
        )}

        <div style={styles.stats}>
          <div style={styles.statCard}>
            <div style={styles.statIcon}></div>
            <div style={styles.statNumber}>{stats.total}</div>
            <div style={styles.statLabel}>Total Requests</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}></div>
            <div style={{...styles.statNumber, color: "#ffc107"}}>{stats.pending}</div>
            <div style={styles.statLabel}>Pending Review</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}></div>
            <div style={{...styles.statNumber, color: "#28a745"}}>{stats.approved}</div>
            <div style={styles.statLabel}>Approved Today</div>
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Pending Clearance Requests</h2>
            <span style={styles.sectionCount}>
              {pendingRequests.length} request(s) pending
            </span>
          </div>

          {loading ? (
            <div style={styles.loading}>
              <div style={styles.spinner}></div>
              <p>Loading pending requests...</p>
            </div>
          ) : pendingRequests.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}></div>
              <h3>No pending clearance requests</h3>
              <p>All clearance requests have been processed</p>
            </div>
          ) : (
            <div style={styles.requestsTable}>
              <div style={styles.tableHeader}>
                <div style={styles.tableCell}>Request ID</div>
                <div style={styles.tableCell}>Student</div>
                <div style={styles.tableCell}>Student ID</div>
                <div style={styles.tableCell}>Pending Depts</div>
                <div style={styles.tableCell}>Status</div>
                <div style={styles.tableCell}>Date</div>
                <div style={styles.tableCell}>Actions</div>
              </div>

              {pendingRequests.map((request) => {
                const overallStatus = getOverallStatus(request);
                const pendingDepts = getPendingDepartments(request);
                
                return (
                  <div key={request.id} style={styles.tableRow}>
                    <div style={styles.tableCell}>
                      <span style={styles.requestId}>{request.request_id}</span>
                    </div>
                    <div style={styles.tableCell}>
                      <span style={styles.studentName}>{request.student_name}</span>
                    </div>
                    <div style={styles.tableCell}>
                      <span style={styles.studentId}>{request.student_id}</span>
                    </div>
                    <div style={styles.tableCell}>
                      <span style={styles.pendingCount}>
                        {pendingDepts} department(s)
                      </span>
                    </div>
                    <div style={styles.tableCell}>
                      <span style={{
                        ...styles.statusBadge,
                        backgroundColor: getStatusColor(overallStatus)
                      }}>
                        {overallStatus.toUpperCase()}
                      </span>
                    </div>
                    <div style={styles.tableCell}>
                      <span style={styles.date}>
                        {new Date(request.date_initiated).toLocaleDateString()}
                      </span>
                    </div>
                    <div style={styles.tableCell}>
                      <button
                        onClick={() => navigate(`/staff/approvals/${request.id}`)}
                        style={styles.reviewButton}
                      >
                        Review
                      </button>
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
    maxWidth: "1200px",
    margin: "0 auto"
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
    fontSize: "28px"
  },
  refreshButton: {
    padding: "8px 16px",
    background: "#1976d2",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },
  error: {
    background: "#ffebee",
    color: "#c62828",
    padding: "15px",
    borderRadius: "4px",
    marginBottom: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  closeError: {
    background: "none",
    border: "none",
    color: "#c62828",
    fontSize: "20px",
    cursor: "pointer",
    padding: "0",
    width: "24px",
    height: "24px"
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "40px"
  },
  statCard: {
    background: "white",
    padding: "25px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    textAlign: "center",
    transition: "transform 0.2s",
    ":hover": {
      transform: "translateY(-5px)"
    }
  },
  statIcon: {
    fontSize: "32px",
    marginBottom: "10px"
  },
  statNumber: {
    fontSize: "36px",
    fontWeight: "bold",
    marginBottom: "5px"
  },
  statLabel: {
    color: "#666",
    fontSize: "14px"
  },
  section: {
    background: "white",
    padding: "30px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px"
  },
  sectionTitle: {
    margin: 0,
    color: "#333",
    fontSize: "22px"
  },
  sectionCount: {
    background: "#e3f2fd",
    color: "#1976d2",
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "14px",
    fontWeight: "500"
  },
  loading: {
    textAlign: "center",
    padding: "40px"
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "4px solid #f3f3f3",
    borderTop: "4px solid #3498db",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
    margin: "0 auto 20px"
  },
  emptyState: {
    textAlign: "center",
    padding: "60px 20px"
  },
  emptyIcon: {
    fontSize: "48px",
    marginBottom: "20px"
  },
  requestsTable: {
    border: "1px solid #e0e0e0",
    borderRadius: "8px",
    overflow: "hidden"
  },
  tableHeader: {
    display: "grid",
    gridTemplateColumns: "1.5fr 1.5fr 1fr 1fr 1fr 1fr 1fr",
    background: "#f8f9fa",
    borderBottom: "1px solid #e0e0e0",
    padding: "15px",
    fontWeight: "bold",
    color: "#333",
    fontSize: "14px"
  },
  tableRow: {
    display: "grid",
    gridTemplateColumns: "1.5fr 1.5fr 1fr 1fr 1fr 1fr 1fr",
    padding: "15px",
    borderBottom: "1px solid #e0e0e0",
    alignItems: "center",
    transition: "background 0.2s",
    ":hover": {
      background: "#f8f9fa"
    }
  },
  tableCell: {
    padding: "0 10px"
  },
  requestId: {
    fontWeight: "500",
    color: "#333",
    fontSize: "14px"
  },
  studentName: {
    color: "#333",
    fontSize: "14px"
  },
  studentId: {
    color: "#666",
    fontSize: "14px"
  },
  pendingCount: {
    background: "#fff3cd",
    color: "#856404",
    padding: "4px 8px",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: "500"
  },
  statusBadge: {
    padding: "4px 8px",
    borderRadius: "4px",
    color: "white",
    fontSize: "12px",
    fontWeight: "bold",
    display: "inline-block"
  },
  date: {
    color: "#666",
    fontSize: "14px"
  },
  reviewButton: {
    padding: "6px 12px",
    background: "#1976d2",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "500",
    transition: "background 0.2s",
    ":hover": {
      background: "#1565c0"
    }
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

export default StaffDashboard;
