import axiosInstance from "./axiosInstance";

export const getEnquiries = async ({
  page = 1,
  limit = 10,
  search = "",
  city = "",
} = {}) => {
  const response = await axiosInstance.get("/enquiries", {
    params: {
      page,
      limit,
      search,
      city: city === "All Cities" ? "" : city,
    },
  });

  return response.data;
};

export const createEnquiry = async (data) => {
  const response = await axiosInstance.post("/enquiries", data);
  return response.data;
};

export const updateEnquiry = async (id, data) => {
  const response = await axiosInstance.put(`/enquiries/${id}`, data);
  return response.data;
};

export const deleteEnquiry = async (id) => {
  const response = await axiosInstance.delete(`/enquiries/${id}`);
  return response.data;
};