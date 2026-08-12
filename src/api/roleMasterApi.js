import axiosInstance from "./axiosInstance";

export const getRoleMasters = async ({
  page = 1,
  limit = 10,
  search = "",
} = {}) => {
  const response = await axiosInstance.get("/role-master", {
    params: {
      page,
      limit,
      search,
    },
  });

  return response.data;
};

export const getAccessPages = async () => {
  const response = await axiosInstance.get("/role-master/access-pages");
  return response.data;
};

export const createRoleMaster = async (data) => {
  const response = await axiosInstance.post("/role-master", data);
  return response.data;
};

export const updateRoleMaster = async (id, data) => {
  const response = await axiosInstance.put(`/role-master/${id}`, data);
  return response.data;
};

export const deleteRoleMaster = async (id) => {
  const response = await axiosInstance.delete(`/role-master/${id}`);
  return response.data;
};