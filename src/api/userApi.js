import axiosInstance from "./axiosInstance";

export const getUsers = async ({
  page = 1,
  limit = 10,
  search = "",
  plotSize = "",
} = {}) => {
  const response = await axiosInstance.get("/users", {
    params: {
      page,
      limit,
      search,
      plotSize: plotSize === "All Plot Sizes" ? "" : plotSize,
    },
  });

  return response.data;
};

export const getUserById = async (id) => {
  const response = await axiosInstance.get(`/users/${id}`);
  return response.data;
};

export const createUser = async (data) => {
  const response = await axiosInstance.post("/users", data);
  return response.data;
};

export const updateUser = async (id, data) => {
  const response = await axiosInstance.put(`/users/${id}`, data);
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await axiosInstance.delete(`/users/${id}`);
  return response.data;
};

export const verifyUser = async (id) => {
  const response = await axiosInstance.put(`/users/${id}/verify`);
  return response.data;
};

export const scheduleUserVisit = async (id, data) => {
  const response = await axiosInstance.post(`/users/${id}/schedule-visit`, data);
  return response.data;
};

export const cancelUser = async (id) => {
  const response = await axiosInstance.put(`/users/${id}/cancel`);
  return response.data;
};