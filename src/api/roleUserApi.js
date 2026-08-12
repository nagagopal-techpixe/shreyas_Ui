import axiosInstance from "./axiosInstance";

export const roleUserLogin = async (data) => {
  const response = await axiosInstance.post("/role-users/login", data);
  return response.data;
};

export const getLoggedInRoleUser = async () => {
  const response = await axiosInstance.get("/role-users/me");
  return response.data;
};

export const getRoleUsers = async ({
  page = 1,
  limit = 10,
  search = "",
  access = "",
} = {}) => {
  const response = await axiosInstance.get("/role-users", {
    params: {
      page,
      limit,
      search,
      access: access === "All Access" ? "" : access,
    },
  });

  return response.data;
};

export const createRoleUser = async (data) => {
  const response = await axiosInstance.post("/role-users", data);
  return response.data;
};

export const updateRoleUser = async (id, data) => {
  const response = await axiosInstance.put(`/role-users/${id}`, data);
  return response.data;
};

export const deleteRoleUser = async (id) => {
  const response = await axiosInstance.delete(`/role-users/${id}`);
  return response.data;
};