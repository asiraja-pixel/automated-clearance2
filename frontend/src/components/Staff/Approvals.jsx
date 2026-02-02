import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "../Layout/Layout";
import { clearanceAPI, departmentAPI } from "../../api";

const StaffApprovals = () => {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [dialogData, setDialogData] = useState(null);
  const [remarks, setRemarks] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pendingResponse, deptResponse] = await Promise.all([
        clearanceAPI.getPendingRequests(),
        departmentAPI.getDepartments()
      ]);

      if (pendingResponse.success && deptResponse.success) {
        const foundRequest = pendingResponse.data.find(req => req.id === id);
        if (foundRequest) {
          setRequest(foundRequest);
          setDepartments(deptResponse.data || []);
        } else {
          setError("Request not found or already processed");
        }
      } else {
        setError(pendingResponse.message || deptResponse.message || "Failed to load data");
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

  const getStatusIcon = (status) => {
    switch (status) {
      case "approved": return "";
      case "rejected": return "";
      default: return "";
    }
  };

  const getMyDepartment = () => {
    const user = JSON.parse(localStorage.getItem("user"));
    return departments.find(dept => dept.name === user?.department);
  };

  const getMyDepartmentDetail = () => {
    const myDept = getMyDepartment();
    if (!myDept || !request?.ClearanceDetails) return null;
    return request.ClearanceDetails.find(detail => detail.department_id === myDept.id);
  };

  const handleOpenDialog = (action) => {
    const myDeptDetail = getMyDepartmentDetail();
    if (!myDeptDetail) return;
    
    setDialogData({
      action,
      departmentId: myDeptDetail.department_id,
      departmentName: myDeptDetail.department_name
    });
    setShowDialog(true);
    setRemarks("");
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    setDialogData(null);
    setRemarks("");
  };

  const handleApproveReject = async () => {
    if (!dialogData || !request) return;

    try {
      setActionLoading(true);
      let response;
      
      if (dialogData.action === "approve") {
        response = await clearanceAPI.approveDepartment(
          request.id,
          dialogData.departmentId,
          remarks
        );
      } else {
        response = await clearanceAPI.rejectDepartment(
          request.id,
          dialogData.departmentId,
          remarks
        );
      }

      if (response.success) {
        handleCloseDialog();
        fetchData(); // Refresh data
      } else {
        setError(response.message || `Failed to ${dialogData.action} request`);
      }
    } catch (err) {
      setError(`Failed to ${dialogData.action} request. Please try again.`);
      console.error(err);
    } finally {
      setActionLoading(false);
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
            onClick={() => navigate("/staff/dashboard")}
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

  const myDept = getMyDepartment();
  const myDeptDetail = getMyDepartmentDetail();

  return (
    <Layout>
      <div style={styles.container}>
        <button 
          onClick={() => navigate("/staff/dashboard")}
          style={styles.backButton}
        >
           Back to Dashboard
        </button>

        <div style={styles.header}>
          <h1 style={styles.title}>Review Clearance Request</h1>
          <span style={styles.requestId}>ID: {request.request_id}</span>
        </div>

        <div style={styles.requestInfo}>
          <div style={styles.infoGrid}>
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
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Total Departments:</span>
              <span style={styles.infoValue}>
                {request.ClearanceDetails?.length || 0}
              </span>
            </div>
          </div>

          {myDept && myDeptDetail && (
            <div style={styles.myDepartmentSection}>
              <h3 style={styles.sectionTitle}>
                Your Department: {myDept.name}
              </h3>
              
              <div style={styles.deptStatusCard}>
                <div style={styles.deptStatusHeader}>
                  <span style={styles.deptStatusLabel}>Current Status:</span>
                  <span style={{
                    ...styles.deptStatusBadge,
                    backgroundColor: getStatusColor(myDeptDetail.status)
                  }}>
                    {myDeptDetail.status.toUpperCase()}
                  </span>
                </div>
                
                {myDeptDetail.remarks && (
                  <div style={styles.remarks}>
                    <strong>Previous Remarks:</strong> {myDeptDetail.remarks}
                  </div>
                )}

                {myDeptDetail.status === "pending" ? (
                  <div style={styles.actionButtons}>
                    <button
                      onClick={() => handleOpenDialog("approve")}
                      style={styles.approveButton}
                    >
                       Approve
                    </button>
                    <button
                      onClick={() => handleOpenDialog("reject")}
                      style={styles.rejectButton}
                    >
                       Reject
                    </button>
                  </div>
                ) : (
                  <div style={styles.alreadyProcessed}>
                    <p>
                      You have already {myDeptDetail.status} this request
                      {myDeptDetail.remarks && ` with remarks: "${myDeptDetail.remarks}"`}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div style={styles.allDepartmentsSection}>
            <h3 style={styles.sectionTitle}>All Department Statuses</h3>
            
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
      </div>

      {/* Approval/Rejection Dialog */}
      {showDialog && (
        <div style={styles.dialogOverlay}>
          <div style={styles.dialog}>
            <div style={styles.dialogHeader}>
              <h3 style={styles.dialogTitle}>
                {dialogData.action === "approve" ? "Approve Request" : "Reject Request"}
              </h3>
              <button onClick={handleCloseDialog} style={styles.closeDialog}>
                
              </button>
            </div>
            
            <div style={styles.dialogContent}>
              <p style={styles.dialogText}>
                You are about to <strong>{dialogData.action}</strong> the clearance request for:
              </p>
              <div style={styles.dialogStudentInfo}>
                <div><strong>Student:</strong> {request.student_name}</div>
                <div><strong>ID:</strong> {request.student_id}</div>
                <div><strong>Department:</strong> {dialogData.departmentName}</div>
              </div>
              
              <div style={styles.remarksInput}>
                <label htmlFor="remarks" style={styles.remarksLabel}>
                  Remarks (Optional):
                </label>
                <textarea
                  id="remarks"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Add remarks for your decision..."
                  rows={3}
                  style={styles.textarea}
                />
              </div>
            </div>

            <div style={styles.dialogActions}>
              <button
                onClick={handleCloseDialog}
                style={styles.cancelButton}
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button
                onClick={handleApproveReject}
                style={{
                  ...styles.actionButton,
                  ...(dialogData.action === "approve" ? styles.approveAction : styles.rejectAction)
                }}
                disabled={actionLoading}
              >
                {actionLoading ? "Processing..." : dialogData.action === "approve" ? "Approve" : "Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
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
  requestId: {
    background: "#e3f2fd",
    color: "#1976d2",
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "14px",
    fontWeight: "500"
  },
  requestInfo: {
    background: "white",
    padding: "25px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
    marginBottom: "30px",
    paddingBottom: "20px",
    borderBottom: "1px solid #e0e0e0"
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
  myDepartmentSection: {
    marginBottom: "30px",
    paddingBottom: "20px",
    borderBottom: "1px solid #e0e0e0"
  },
  sectionTitle: {
    marginTop: 0,
    marginBottom: "15px",
    color: "#333",
    fontSize: "18px"
  },
  deptStatusCard: {
    background: "#f8f9fa",
    padding: "20px",
    borderRadius: "8px",
    border: "1px solid #e0e0e0"
  },
  deptStatusHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px"
  },
  deptStatusLabel: {
    color: "#333",
    fontSize: "16px",
    fontWeight: "500"
  },
  deptStatusBadge: {
    padding: "6px 12px",
    borderRadius: "4px",
    color: "white",
    fontSize: "14px",
    fontWeight: "bold"
  },
  actionButtons: {
    display: "flex",
    gap: "15px",
    marginTop: "20px"
  },
  approveButton: {
    flex: 1,
    padding: "12px",
    background: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px"
  },
  rejectButton: {
    flex: 1,
    padding: "12px",
    background: "#dc3545",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px"
  },
  alreadyProcessed: {
    background: "#e8f5e9",
    border: "1px solid #c3e6cb",
    color: "#155724",
    padding: "15px",
    borderRadius: "4px",
    marginTop: "15px"
  },
  allDepartmentsSection: {
    marginTop: "20px"
  },
  departmentsList: {
    display: "flex",
    flexDirection: "column",
    gap: "15px"
  },
  departmentItem: {
    padding: "15px",
    background: "#f8f9fa",
    borderRadius: "8px"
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
    background: "white",
    padding: "10px",
    borderRadius: "4px",
    fontSize: "14px",
    color: "#666",
    lineHeight: "1.5",
    marginTop: "10px"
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
  },
  // Dialog Styles
  dialogOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000
  },
  dialog: {
    background: "white",
    borderRadius: "8px",
    width: "90%",
    maxWidth: "500px",
    maxHeight: "90vh",
    overflow: "auto"
  },
  dialogHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px",
    borderBottom: "1px solid #e0e0e0"
  },
  dialogTitle: {
    margin: 0,
    color: "#333",
    fontSize: "20px"
  },
  closeDialog: {
    background: "none",
    border: "none",
    color: "#666",
    fontSize: "24px",
    cursor: "pointer",
    padding: "0",
    width: "30px",
    height: "30px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  dialogContent: {
    padding: "20px"
  },
  dialogText: {
    margin: "0 0 15px 0",
    color: "#333",
    lineHeight: "1.5"
  },
  dialogStudentInfo: {
    background: "#f8f9fa",
    padding: "15px",
    borderRadius: "4px",
    marginBottom: "20px"
  },
  remarksInput: {
    marginTop: "15px"
  },
  remarksLabel: {
    display: "block",
    marginBottom: "8px",
    fontWeight: "bold",
    color: "#333"
  },
  textarea: {
    width: "100%",
    padding: "12px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "14px",
    fontFamily: "inherit",
    resize: "vertical"
  },
  dialogActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "15px",
    padding: "20px",
    borderTop: "1px solid #e0e0e0"
  },
  cancelButton: {
    padding: "10px 20px",
    background: "#f8f9fa",
    border: "1px solid #dee2e6",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px"
  },
  actionButton: {
    padding: "10px 20px",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold"
  },
  approveAction: {
    background: "#28a745"
  },
  rejectAction: {
    background: "#dc3545"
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

export default StaffApprovals;
