import axiosInstance from "./axiosInstance";

export const getCustomers = async ({
  page = 1,
  limit = 10,
  search = "",
  paymentStatus = "",
} = {}) => {
  const response = await axiosInstance.get("/customers", {
    params: {
      page,
      limit,
      search,
      paymentStatus: paymentStatus === "All Status" ? "" : paymentStatus,
    },
  });

  return response.data;
};

export const checkCustomerBySiteVisit = async (siteVisitId) => {
  if (!siteVisitId) {
    throw new Error("Site visit ID is required.");
  }

  const response = await axiosInstance.get(
    `/customers/site-visit/${siteVisitId}/check`
  );

  return response.data;
};

export const createCustomer = async (data) => {
  const response = await axiosInstance.post("/customers", data);
  return response.data;
};

export const updateCustomer = async (id, data) => {
  const response = await axiosInstance.put(`/customers/${id}`, data);
  return response.data;
};

export const deleteCustomer = async (id) => {
  const response = await axiosInstance.delete(`/customers/${id}`);
  return response.data;
};