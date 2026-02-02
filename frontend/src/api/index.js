import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

// Request interceptor - add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear invalid token
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    return response.data;
  }
};

// Department API
export const departmentAPI = {
  getDepartments: async () => {
    const response = await api.get("/departments");
    return response.data;
  }
};

// Admin API
export const adminAPI = {
  getStatistics: async () => {
    const response = await api.get("/admin/statistics");
    return response.data;
  }
};

// Clearance API
export const clearanceAPI = {
  getMyRequests: async () => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user.student_id) return { success: false, data: [] };
    const response = await api.get(`/clearance/student/${user.student_id}`);
    return response.data;
  }
};

