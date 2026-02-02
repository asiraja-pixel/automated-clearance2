import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import Login from "./components/Auth/Login";
import ProtectedRoute from "./components/Auth/ProtectedRoute";
import StudentDashboard from "./components/Student/Dashboard";
import ClearanceRequest from "./components/Student/ClearanceRequest";
import RequestDetails from "./components/Student/RequestDetails";
import History from "./components/Student/History";
import StaffDashboard from "./components/Staff/Dashboard";
import StaffApprovals from "./components/Staff/Approvals";

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          {/* Student Routes */}
          <Route element={<ProtectedRoute requiredRole="student" />}>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/request" element={<ClearanceRequest />} />
            <Route path="/student/requests/:id" element={<RequestDetails />} />
            <Route path="/student/history" element={<History />} />
          </Route>

          {/* Staff Routes */}
          <Route element={<ProtectedRoute requiredRole="staff" />}>
            <Route path="/staff/dashboard" element={<StaffDashboard />} />
            <Route path="/staff/approvals/:id" element={<StaffApprovals />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute requiredRole="admin" />}>
            <Route path="/admin/dashboard" element={<div style={{padding: "20px"}}>Admin Dashboard - Coming Soon</div>} />
            <Route path="/admin/users" element={<div style={{padding: "20px"}}>User Management - Coming Soon</div>} />
            <Route path="/admin/departments" element={<div style={{padding: "20px"}}>Departments - Coming Soon</div>} />
          </Route>

          {/* Default route */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;


