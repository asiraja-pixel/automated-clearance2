import React, { useState, useEffect } from "react";
import Layout from "../Layout/Layout";
import { adminAPI, clearanceAPI, departmentAPI } from "../../api";

const AdminDashboard = () => {
  const [statistics, setStatistics] = useState({});
  const [allRequests, setAllRequests] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, requestsResponse, deptResponse] = await Promise.all([
        adminAPI.getStatistics(),
        adminAPI.getAllClearanceRequests(),
        departmentAPI.getDepartments()
      ]);

      if (statsResponse.success) {
        setStatistics(statsResponse.data || {});
      }

      if (requestsResponse.success) {
        setAllRequests(requestsResponse.data || []);
      }

      if (deptResponse.success) {
        setDepartments(deptResponse.data || []);
      }

      if (!statsResponse.success && !requestsResponse.success) {
        setError("Failed to load dashboard data");
      }
    } catch (err) {
      setError("Failed to load dashboard data. Please try again.");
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

  const calculateStats = () => {
    const totalRequests = allRequests.length;
    const approvedRequests = allRequests.filter(r => getOverallStatus(r) === "approved").length;
    const pendingRequests = allRequests.filter(r => getOverallStatus(r) === "pending").length;
    const rejectedRequests = allRequests.filter(r => getOverallStatus(r) === "rejected").length;
    
    return {
      totalRequests,
      approvedRequests,
      pendingRequests,
      rejectedRequests,
      totalDepartments: departments.length,
      totalStudents: statistics.totalStudents || 0,
      totalStaff: statistics.totalStaff || 0,
      totalAdmins: statistics.totalAdmins || 0
    };
  };

  const stats = calculateStats();

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Admin Dashboard</h1>
          <button
            onClick={fetchDashboardData}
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

        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statIcon}></div>
            <div style={styles.statNumber}>{stats.totalRequests}</div>
            <div style={styles.statLabel}>Total Requests</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}></div>
            <div style={{...styles.statNumber, color: "#28a745"}}>{stats.approvedRequests}</div>
            <div style={styles.statLabel}>Approved</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}></div>
            <div style={{...styles.statNumber, color: "#ffc107"}}>{stats.pendingRequests}</div>
            <div style={styles.statLabel}>Pending</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}></div>
            <div style={{...styles.statNumber, color: "#dc3545"}}>{stats.rejectedRequests}</div>
            <div style={styles.statLabel}>Rejected</div>
          </div>
        </div>

        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statIcon}></div>
            <div style={styles.statNumber}>{stats.totalDepartments}</div>
            <div style={styles.statLabel}>Departments</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}></div>
            <div style={{...styles.statNumber, color: "#1976d2"}}>{stats.totalStudents}</div>
            <div style={styles.statLabel}>Students</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}></div>
            <div style={{...styles.statNumber, color: "#ff9800"}}>{stats.totalStaff}</div>
            <div style={styles.statLabel}>Staff</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}></div>
            <div style={{...styles.statNumber, color: "#f44336"}}>{stats.totalAdmins}</div>
            <div style={styles.statLabel}>Admins</div>
          </div>
        </div>

        <div style={styles.sections}>
          <div style={styles.section}>
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>Recent Clearance Requests</h2>
              <span style={styles.sectionCount}>
                {Math.min(allRequests.length, 5)} of {allRequests.length}
              </span>
            </div>

            {loading ? (
              <div style={styles.loading}>
                <div style={styles.spinner}></div>
                <p>Loading requests...</p>
              </div>
            ) : allRequests.length === 0 ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}></div>
                <p>No clearance requests yet</p>
              </div>
            ) : (
              <div style={styles.requestsList}>
                {allRequests.slice(0, 5).map((request) => {
                  const overallStatus = getOverallStatus(request);
                  return (
                    <div key={request.id} style={styles.requestItem}>
                      <div style={styles.requestInfo}>
                        <span style={styles.requestId}>{request.request_id}</span>
                        <span style={styles.studentName}>{request.student_name}</span>
                        <span style={styles.studentId}>({request.student_id})</span>
                      </div>
                      <div style={styles.requestMeta}>
                        <span style={styles.date}>
                          {new Date(request.date_initiated).toLocaleDateString()}
                        </span>
                        <span style={{
                          ...styles.statusBadge,
                          backgroundColor: getStatusColor(overallStatus)
                        }}>
                          {overallStatus.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div style={styles.section}>
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>Departments</h2>
              <span style={styles.sectionCount}>
                {departments.length} departments
              </span>
            </div>

            {loading ? (
              <div style={styles.loading}>
                <div style={styles.spinner}></div>
                <p>Loading departments...</p>
              </div>
            ) : departments.length === 0 ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}></div>
                <p>No departments configured</p>
              </div>
            ) : (
              <div style={styles.departmentsList}>
                {departments.slice(0, 5).map((dept) => (
                  <div key={dept.id} style={styles.departmentItem}>
                    <div style={styles.departmentIcon}></div>
                    <div style={styles.departmentInfo}>
                      <span style={styles.departmentName}>{dept.name}</span>
                      {dept.description && (
                        <span style={styles.departmentDescription}>
                          {dept.description}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={styles.quickActions}>
          <h2 style={styles.sectionTitle}>Quick Actions</h2>
          <div style={styles.actionsGrid}>
            <button style={styles.actionButton}>
              <span style={styles.actionIcon}></span>
              <span style={styles.actionText}>Manage Users</span>
            </button>
            <button style={styles.actionButton}>
              <span style={styles.actionIcon}></span>
              <span style={styles.actionText}>Manage Departments</span>
            </button>
            <button style={styles.actionButton}>
              <span style={styles.actionIcon}></span>
              <span style={styles.actionText}>View Reports</span>
            </button>
            <button style={styles.actionButton}>
              <span style={styles.actionIcon}></span>
              <span style={styles.actionText}>System Settings</span>
            </button>
          </div>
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
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "30px"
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
  sections: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: "30px",
    marginBottom: "40px"
  },
  section: {
    background: "white",
    padding: "25px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px"
  },
  sectionTitle: {
    margin: 0,
    color: "#333",
    fontSize: "20px"
  },
  sectionCount: {
    background: "#e3f2fd",
    color: "#1976d2",
    padding: "4px 12px",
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
    padding: "40px 20px",
    color: "#666"
  },
  emptyIcon: {
    fontSize: "48px",
    marginBottom: "15px"
  },
  requestsList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },
  requestItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px",
    background: "#f8f9fa",
    borderRadius: "6px",
    borderLeft: "4px solid #1976d2"
  },
  requestInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "4px"
  },
  requestId: {
    fontWeight: "bold",
    color: "#333",
    fontSize: "14px"
  },
  studentName: {
    color: "#333",
    fontSize: "13px"
  },
  studentId: {
    color: "#666",
    fontSize: "12px"
  },
  requestMeta: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "8px"
  },
  date: {
    color: "#666",
    fontSize: "12px"
  },
  statusBadge: {
    padding: "4px 8px",
    borderRadius: "4px",
    color: "white",
    fontSize: "11px",
    fontWeight: "bold",
    minWidth: "70px",
    textAlign: "center"
  },
  departmentsList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },
  departmentItem: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    padding: "15px",
    background: "#f8f9fa",
    borderRadius: "6px",
    borderLeft: "4px solid #4caf50"
  },
  departmentIcon: {
    fontSize: "24px"
  },
  departmentInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "4px"
  },
  departmentName: {
    fontWeight: "bold",
    color: "#333",
    fontSize: "14px"
  },
  departmentDescription: {
    color: "#666",
    fontSize: "12px"
  },
  quickActions: {
    background: "white",
    padding: "25px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  actionsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginTop: "20px"
  },
  actionButton: {
    background: "#f8f9fa",
    border: "2px solid #e0e0e0",
    borderRadius: "8px",
    padding: "20px",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "10px",
    transition: "all 0.2s",
    ":hover": {
      background: "#e3f2fd",
      borderColor: "#1976d2",
      transform: "translateY(-2px)"
    }
  },
  actionIcon: {
    fontSize: "32px"
  },
  actionText: {
    color: "#333",
    fontSize: "14px",
    fontWeight: "500"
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

export default AdminDashboard;
