import axiosInstance from "./axiosInstance";

export const createAdmin = async (data) => {
  const response = await axiosInstance.post("/auth/create-admin", data);
  return response.data?.data || response.data;
};

export const adminLogin = async (data) => {
  const response = await axiosInstance.post("/auth/login", data);
  return response.data;
};

export const refreshAdminToken = async (refreshToken) => {
  const response = await axiosInstance.post("/auth/refresh-token", {
    refreshToken,
  });

  return response.data;
};

export const forgotPassword = async (data) => {
  const response = await axiosInstance.post("/auth/forgot-password", data);
  return response.data;
};

export const resetPassword = async (token, data) => {
  const response = await axiosInstance.post(
    `/auth/reset-password/${token}`,
    data
  );

  return response.data;
};