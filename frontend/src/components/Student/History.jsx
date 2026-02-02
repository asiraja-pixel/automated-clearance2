import React, { useState, useEffect } from "react";
import Layout from "../Layout/Layout";
import { clearanceAPI } from "../../api";

const History = () => {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("all"); // all, approved, rejected
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        setError(response.message || "Failed to load requests");
      }
    } catch (err) {
      setError("Failed to load requests. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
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

  const getStatusColor = (status) => {
    switch (status) {
      case "approved": return "#28a745";
      case "rejected": return "#dc3545";
      case "pending": return "#ffc107";
      default: return "#6c757d";
    }
  };

  const filteredRequests = requests.filter(request => {
    const status = getOverallStatus(request);
    if (filter === "all") return true;
    if (filter === "completed") return status === "approved" || status === "rejected";
    return status === filter;
  });

  const completedRequests = requests.filter(req => {
    const status = getOverallStatus(req);
    return status === "approved" || status === "rejected";
  }).length;

  return (
    <Layout>
      <div style={styles.container}>
        <h1 style={styles.title}>Request History</h1>
        
        {error && (
          <div style={styles.error}>
            {error}
            <button onClick={() => setError("")} style={styles.closeError}>
              
            </button>
          </div>
        )}

        <div style={styles.stats}>
          <div style={styles.statCard}>
            <div style={styles.statNumber}>{requests.length}</div>
            <div style={styles.statLabel}>Total Requests</div>
          </div>
          <div style={styles.statCard}>
            <div style={{...styles.statNumber, color: "#28a745"}}>
              {requests.filter(r => getOverallStatus(r) === "approved").length}
            </div>
            <div style={styles.statLabel}>Approved</div>
          </div>
          <div style={styles.statCard}>
            <div style={{...styles.statNumber, color: "#dc3545"}}>
              {requests.filter(r => getOverallStatus(r) === "rejected").length}
            </div>
            <div style={styles.statLabel}>Rejected</div>
          </div>
          <div style={styles.statCard}>
            <div style={{...styles.statNumber, color: "#17a2b8"}}>
              {completedRequests}
            </div>
            <div style={styles.statLabel}>Completed</div>
          </div>
        </div>

        <div style={styles.filters}>
          <button
            onClick={() => setFilter("all")}
            style={{
              ...styles.filterButton,
              ...(filter === "all" ? styles.filterActive : {})
            }}
          >
            All Requests
          </button>
          <button
            onClick={() => setFilter("completed")}
            style={{
              ...styles.filterButton,
              ...(filter === "completed" ? styles.filterActive : {})
            }}
          >
            Completed
          </button>
          <button
            onClick={() => setFilter("approved")}
            style={{
              ...styles.filterButton,
              ...(filter === "approved" ? styles.filterActive : {})
            }}
          >
            Approved Only
          </button>
          <button
            onClick={() => setFilter("rejected")}
            style={{
              ...styles.filterButton,
              ...(filter === "rejected" ? styles.filterActive : {})
            }}
          >
            Rejected Only
          </button>
        </div>

        {loading ? (
          <div style={styles.loading}>
            <div style={styles.spinner}></div>
            <p>Loading request history...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}></div>
            <h3>No requests found</h3>
            <p>{filter === "all" ? "You haven't made any clearance requests yet." : `No ${filter} requests found.`}</p>
          </div>
        ) : (
          <div style={styles.historyTable}>
            <div style={styles.tableHeader}>
              <div style={styles.tableCell}>Request ID</div>
              <div style={styles.tableCell}>Date</div>
              <div style={styles.tableCell}>Departments</div>
              <div style={styles.tableCell}>Status</div>
              <div style={styles.tableCell}>Completion Date</div>
              <div style={styles.tableCell}>Actions</div>
            </div>

            {filteredRequests.map((request) => {
              const overallStatus = getOverallStatus(request);
              const completionDate = overallStatus === "pending" 
                ? "In Progress" 
                : new Date(request.updatedAt || request.date_initiated).toLocaleDateString();
              
              return (
                <div key={request.id} style={styles.tableRow}>
                  <div style={styles.tableCell}>
                    <span style={styles.requestId}>{request.request_id}</span>
                  </div>
                  <div style={styles.tableCell}>
                    {new Date(request.date_initiated).toLocaleDateString()}
                  </div>
                  <div style={styles.tableCell}>
                    {request.ClearanceDetails?.length || 0} departments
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
                    <span style={{
                      color: overallStatus === "pending" ? "#ffc107" : "#28a745",
                      fontSize: "14px"
                    }}>
                      {completionDate}
                    </span>
                  </div>
                  <div style={styles.tableCell}>
                    <button
                      onClick={() => window.location.href = `/student/requests/${request.id}`}
                      style={styles.viewButton}
                    >
                      View
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

const styles = {
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "20px"
  },
  title: {
    marginBottom: "30px",
    color: "#333"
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
    cursor: "pointer"
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "30px"
  },
  statCard: {
    background: "white",
    padding: "20px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    textAlign: "center"
  },
  statNumber: {
    fontSize: "32px",
    fontWeight: "bold",
    marginBottom: "5px"
  },
  statLabel: {
    color: "#666",
    fontSize: "14px"
  },
  filters: {
    display: "flex",
    gap: "10px",
    marginBottom: "20px",
    flexWrap: "wrap"
  },
  filterButton: {
    padding: "8px 16px",
    background: "#f8f9fa",
    border: "1px solid #dee2e6",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px"
  },
  filterActive: {
    background: "#1976d2",
    color: "white",
    borderColor: "#1976d2"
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
    padding: "60px 20px",
    background: "#f8f9fa",
    borderRadius: "8px"
  },
  emptyIcon: {
    fontSize: "48px",
    marginBottom: "20px",
    opacity: 0.5
  },
  historyTable: {
    background: "white",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    overflow: "hidden"
  },
  tableHeader: {
    display: "grid",
    gridTemplateColumns: "1.5fr 1fr 1fr 1fr 1.5fr 1fr",
    background: "#f8f9fa",
    padding: "15px 20px",
    fontWeight: "bold",
    color: "#333",
    fontSize: "14px",
    borderBottom: "2px solid #e0e0e0"
  },
  tableRow: {
    display: "grid",
    gridTemplateColumns: "1.5fr 1fr 1fr 1fr 1.5fr 1fr",
    padding: "15px 20px",
    borderBottom: "1px solid #e0e0e0",
    alignItems: "center",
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
  statusBadge: {
    padding: "4px 8px",
    borderRadius: "4px",
    color: "white",
    fontSize: "12px",
    fontWeight: "bold",
    display: "inline-block"
  },
  viewButton: {
    padding: "6px 12px",
    background: "#1976d2",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "12px"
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

export default History;
