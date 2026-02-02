import React, { useState, useEffect } from "react";
import Layout from "../Layout/Layout";
import { adminAPI, departmentAPI } from "../../api";

const AdminTest = () => {
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const runTests = async () => {
    setLoading(true);
    const results = [];
    
    try {
      // Test 1: Check if token exists
      const token = localStorage.getItem("token");
      results.push({
        test: "Check authentication token",
        status: token ? "PASS" : "FAIL",
        message: token ? `Token exists (${token.substring(0, 20)}...)` : "No token found"
      });

      // Test 2: Check user data
      const user = JSON.parse(localStorage.getItem("user") || "null");
      results.push({
        test: "Check user data",
        status: user ? "PASS" : "FAIL",
        message: user ? `User: ${user.name} (${user.role})` : "No user data"
      });

      // Test 3: Test statistics endpoint
      const statsResponse = await adminAPI.getStatistics();
      results.push({
        test: "Test /api/admin/statistics",
        status: statsResponse.success ? "PASS" : "FAIL",
        message: statsResponse.success 
          ? `Success: ${JSON.stringify(statsResponse.data).substring(0, 100)}...`
          : `Error: ${statsResponse.message}`
      });

      // Test 4: Test departments endpoint
      const deptResponse = await departmentAPI.getDepartments();
      results.push({
        test: "Test /api/departments",
        status: deptResponse.success ? "PASS" : "FAIL",
        message: deptResponse.success
          ? `Success: Found ${deptResponse.data?.length || 0} departments`
          : `Error: ${deptResponse.message}`
      });

      // Test 5: Direct fetch test (bypass axios)
      try {
        const directResponse = await fetch("http://localhost:5000/api/admin/statistics", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const directData = await directResponse.json();
        results.push({
          test: "Direct fetch test",
          status: directResponse.ok ? "PASS" : "FAIL",
          message: directResponse.ok
            ? `Status: ${directResponse.status}, Data: ${JSON.stringify(directData).substring(0, 100)}...`
            : `Status: ${directResponse.status}, Error: ${directResponse.statusText}`
        });
      } catch (fetchError) {
        results.push({
          test: "Direct fetch test",
          status: "FAIL",
          message: `Fetch error: ${fetchError.message}`
        });
      }

    } catch (error) {
      results.push({
        test: "Overall test suite",
        status: "FAIL",
        message: `Unexpected error: ${error.message}`
      });
    }

    setTestResults(results);
    setLoading(false);
  };

  return (
    <Layout>
      <div style={styles.container}>
        <h1>Admin API Test Suite</h1>
        
        <button 
          onClick={runTests} 
          style={styles.testButton}
          disabled={loading}
        >
          {loading ? "Running Tests..." : "Run API Tests"}
        </button>

        <div style={styles.results}>
          <h2>Test Results</h2>
          {testResults.length === 0 ? (
            <p>Click "Run API Tests" to start testing</p>
          ) : (
            testResults.map((result, index) => (
              <div 
                key={index} 
                style={{
                  ...styles.resultItem,
                  background: result.status === "PASS" ? "#e8f5e9" : "#ffebee",
                  borderLeft: result.status === "PASS" ? "4px solid #4caf50" : "4px solid #f44336"
                }}
              >
                <div style={styles.resultHeader}>
                  <span style={styles.testName}>{result.test}</span>
                  <span style={{
                    ...styles.statusBadge,
                    color: result.status === "PASS" ? "#4caf50" : "#f44336"
                  }}>
                    {result.status}
                  </span>
                </div>
                <div style={styles.resultMessage}>{result.message}</div>
              </div>
            ))
          )}
        </div>

        <div style={styles.debugInfo}>
          <h3>Debug Information</h3>
          <div style={styles.debugSection}>
            <h4>Local Storage:</h4>
            <pre style={styles.codeBlock}>
              Token: {localStorage.getItem("token") ? "Exists" : "Missing"}
              User: {localStorage.getItem("user") || "Missing"}
            </pre>
          </div>
          <div style={styles.debugSection}>
            <h4>API Configuration:</h4>
            <pre style={styles.codeBlock}>
              API URL: {process.env.REACT_APP_API_URL || "http://localhost:5000/api"}
            </pre>
          </div>
        </div>
      </div>
    </Layout>
  );
};

const styles = {
  container: {
    maxWidth: "800px",
    margin: "0 auto",
    padding: "20px"
  },
  testButton: {
    padding: "12px 24px",
    background: "#1976d2",
    color: "white",
    border: "none",
    borderRadius: "6px",
    fontSize: "16px",
    cursor: "pointer",
    marginBottom: "30px"
  },
  results: {
    marginBottom: "40px"
  },
  resultItem: {
    padding: "15px",
    marginBottom: "10px",
    borderRadius: "4px"
  },
  resultHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px"
  },
  testName: {
    fontWeight: "bold",
    fontSize: "16px"
  },
  statusBadge: {
    fontWeight: "bold",
    fontSize: "14px"
  },
  resultMessage: {
    fontSize: "14px",
    lineHeight: "1.5"
  },
  debugInfo: {
    background: "#f5f5f5",
    padding: "20px",
    borderRadius: "8px"
  },
  debugSection: {
    marginBottom: "20px"
  },
  codeBlock: {
    background: "white",
    padding: "15px",
    borderRadius: "4px",
    fontSize: "12px",
    overflow: "auto"
  }
};

export default AdminTest;
