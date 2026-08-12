import axios from "axios";
import { clearAuthStorage, getAuthToken } from "../constants/storageKeys";


const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";
  
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = getAuthToken();

    config.headers = config.headers || {};

    console.log("API Request:", `${API_BASE_URL}${config.url}`);

    if (token && token !== "null" && token !== "undefined") {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    if (!(config.data instanceof FormData)) {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

let isRedirectingToLogin = false;

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";

    console.error("API Error:", {
      url: `${API_BASE_URL}${requestUrl}`,
      status,
      message: error.message,
      data: error.response?.data,
    });

    const isAuthApi =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/create-admin") ||
      requestUrl.includes("/auth/forgot-password") ||
      requestUrl.includes("/auth/reset-password");

    if (status === 401 && !isAuthApi && !isRedirectingToLogin) {
      isRedirectingToLogin = true;

      clearAuthStorage();

      alert("Session expired. Please login again.");

      window.location.replace("/login");
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;