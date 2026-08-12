import React from "react";
import { Navigate } from "react-router-dom";
import {
  STORAGE_KEYS,
  clearAuthStorage,
  getAuthToken,
} from "../constants/storageKeys";

const ProtectedRoute = ({ children }) => {
  const isLoggedIn =
    localStorage.getItem(STORAGE_KEYS.IS_ADMIN_LOGGED_IN) === "true";

  const token = getAuthToken();

  if (!isLoggedIn || !token) {
    clearAuthStorage();
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;