import React, { useState, useEffect } from "react";
import Layout from "../Layout/Layout";
import { adminAPI } from "../../api";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getUsers();
      
      if (response.success) {
        setUsers(response.data || []);
      } else {
        setError(response.message || "Failed to load users");
        // If no users endpoint, show sample data
        if (response.message?.includes("coming soon")) {
          setUsers(getSampleUsers());
        }
      }
    } catch (err) {
      setError("Failed to load users. Please try again.");
      console.error(err);
      // Show sample data on error
      setUsers(getSampleUsers());
    } finally {
      setLoading(false);
    }
  };

  const getSampleUsers = () => {
    return [
      { id: 1, name: "Admin User", email: "admin@uni.edu", role: "admin", department: "Administration", student_id: null },
      { id: 2, name: "Staff User", email: "staff@uni.edu", role: "staff", department: "Library", student_id: null },
      { id: 3, name: "Student User", email: "student@uni.edu", role: "student", department: "Computer Science", student_id: "STU001" },
      { id: 4, name: "John Doe", email: "john@uni.edu", role: "student", department: "Engineering", student_id: "STU002" },
      { id: 5, name: "Jane Smith", email: "jane@uni.edu", role: "staff", department: "Finance", student_id: null }
    ];
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin": return "#f44336";
      case "staff": return "#2196f3";
      case "student": return "#4caf50";
      default: return "#757575";
    }
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.student_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>User Management</h1>
          <button
            onClick={fetchUsers}
            style={styles.refreshButton}
            disabled={loading}
          >
            {loading ? "Refreshing..." : " Refresh"}
          </button>
        </div>

        {error && !error.includes("coming soon") && (
          <div style={styles.error}>
            {error}
            <button onClick={() => setError("")} style={styles.closeError}>
              
            </button>
          </div>
        )}

        {error.includes("coming soon") && (
          <div style={styles.info}>
             User management API is coming soon. Showing sample data.
          </div>
        )}

        <div style={styles.controls}>
          <div style={styles.searchBox}>
            <input
              type="text"
              placeholder="Search users by name, email, role, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
            />
            <span style={styles.searchIcon}></span>
          </div>
          <button style={styles.addButton}>
            + Add New User
          </button>
        </div>

        <div style={styles.stats}>
          <div style={styles.stat}>
            <span style={styles.statNumber}>{users.length}</span>
            <span style={styles.statLabel}>Total Users</span>
          </div>
          <div style={styles.stat}>
            <span style={{...styles.statNumber, color: "#4caf50"}}>
              {users.filter(u => u.role === "student").length}
            </span>
            <span style={styles.statLabel}>Students</span>
          </div>
          <div style={styles.stat}>
            <span style={{...styles.statNumber, color: "#2196f3"}}>
              {users.filter(u => u.role === "staff").length}
            </span>
            <span style={styles.statLabel}>Staff</span>
          </div>
          <div style={styles.stat}>
            <span style={{...styles.statNumber, color: "#f44336"}}>
              {users.filter(u => u.role === "admin").length}
            </span>
            <span style={styles.statLabel}>Admins</span>
          </div>
        </div>

        {loading ? (
          <div style={styles.loading}>
            <div style={styles.spinner}></div>
            <p>Loading users...</p>
          </div>
        ) : (
          <div style={styles.usersTable}>
            <div style={styles.tableHeader}>
              <div style={styles.tableCell}>Name</div>
              <div style={styles.tableCell}>Email</div>
              <div style={styles.tableCell}>Role</div>
              <div style={styles.tableCell}>Department</div>
              <div style={styles.tableCell}>Student ID</div>
              <div style={styles.tableCell}>Actions</div>
            </div>

            {filteredUsers.length === 0 ? (
              <div style={styles.noResults}>
                <div style={styles.noResultsIcon}></div>
                <h3>No users found</h3>
                <p>Try a different search term</p>
              </div>
            ) : (
              filteredUsers.map((user) => (
                <div key={user.id} style={styles.tableRow}>
                  <div style={styles.tableCell}>
                    <div style={styles.userInfo}>
                      <div style={{
                        ...styles.userAvatar,
                        backgroundColor: getRoleColor(user.role)
                      }}>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div style={styles.userDetails}>
                        <span style={styles.userName}>{user.name}</span>
                      </div>
                    </div>
                  </div>
                  <div style={styles.tableCell}>
                    <span style={styles.userEmail}>{user.email}</span>
                  </div>
                  <div style={styles.tableCell}>
                    <span style={{
                      ...styles.roleBadge,
                      backgroundColor: getRoleColor(user.role)
                    }}>
                      {user.role.toUpperCase()}
                    </span>
                  </div>
                  <div style={styles.tableCell}>
                    <span style={styles.department}>
                      {user.department || "N/A"}
                    </span>
                  </div>
                  <div style={styles.tableCell}>
                    <span style={styles.studentId}>
                      {user.student_id || "N/A"}
                    </span>
                  </div>
                  <div style={styles.tableCell}>
                    <div style={styles.actionButtons}>
                      <button style={styles.editButton} title="Edit">
                        
                      </button>
                      <button style={styles.deleteButton} title="Delete">
                        
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        <div style={styles.pagination}>
          <button style={styles.pageButton} disabled>
             Previous
          </button>
          <span style={styles.pageInfo}>
            Showing {filteredUsers.length} of {users.length} users
          </span>
          <button style={styles.pageButton}>
            Next 
          </button>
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
  info: {
    background: "#e3f2fd",
    color: "#1976d2",
    padding: "15px",
    borderRadius: "4px",
    marginBottom: "20px"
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
  controls: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
    gap: "20px"
  },
  searchBox: {
    flex: 1,
    position: "relative"
  },
  searchInput: {
    width: "100%",
    padding: "12px 40px 12px 15px",
    border: "2px solid #e0e0e0",
    borderRadius: "8px",
    fontSize: "14px",
    transition: "border 0.2s",
    ":focus": {
      outline: "none",
      borderColor: "#1976d2"
    }
  },
  searchIcon: {
    position: "absolute",
    right: "15px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#666"
  },
  addButton: {
    padding: "12px 24px",
    background: "#4caf50",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold",
    whiteSpace: "nowrap"
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "15px",
    marginBottom: "30px"
  },
  stat: {
    background: "white",
    padding: "20px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    textAlign: "center"
  },
  statNumber: {
    display: "block",
    fontSize: "32px",
    fontWeight: "bold",
    marginBottom: "5px"
  },
  statLabel: {
    color: "#666",
    fontSize: "14px"
  },
  loading: {
    textAlign: "center",
    padding: "60px 20px"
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
  usersTable: {
    background: "white",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    overflow: "hidden",
    marginBottom: "30px"
  },
  tableHeader: {
    display: "grid",
    gridTemplateColumns: "2fr 2fr 1fr 1.5fr 1fr 1fr",
    background: "#f8f9fa",
    padding: "15px 20px",
    fontWeight: "bold",
    color: "#333",
    fontSize: "14px",
    borderBottom: "2px solid #e0e0e0"
  },
  tableRow: {
    display: "grid",
    gridTemplateColumns: "2fr 2fr 1fr 1.5fr 1fr 1fr",
    padding: "15px 20px",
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
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "12px"
  },
  userAvatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: "bold",
    fontSize: "16px",
    flexShrink: 0
  },
  userDetails: {
    display: "flex",
    flexDirection: "column"
  },
  userName: {
    fontWeight: "500",
    color: "#333",
    fontSize: "14px"
  },
  userEmail: {
    color: "#666",
    fontSize: "14px"
  },
  roleBadge: {
    padding: "4px 8px",
    borderRadius: "4px",
    color: "white",
    fontSize: "12px",
    fontWeight: "bold",
    display: "inline-block"
  },
  department: {
    color: "#333",
    fontSize: "14px"
  },
  studentId: {
    color: "#666",
    fontSize: "14px",
    fontFamily: "monospace"
  },
  actionButtons: {
    display: "flex",
    gap: "8px"
  },
  editButton: {
    padding: "6px 12px",
    background: "#ffc107",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px"
  },
  deleteButton: {
    padding: "6px 12px",
    background: "#dc3545",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px"
  },
  noResults: {
    textAlign: "center",
    padding: "60px 20px"
  },
  noResultsIcon: {
    fontSize: "48px",
    marginBottom: "15px",
    opacity: 0.5
  },
  pagination: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px",
    background: "white",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  pageButton: {
    padding: "8px 16px",
    background: "#1976d2",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px"
  },
  pageInfo: {
    color: "#666",
    fontSize: "14px"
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

export default Users;
