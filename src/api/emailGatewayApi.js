import axiosInstance from "./axiosInstance";

export const getEmailGateways = async (params = {}) => {
  const response = await axiosInstance.get("/email-gateways", { params });
  return response.data;
};

export const createEmailGateway = async (payload) => {
  const response = await axiosInstance.post("/email-gateways", payload);
  return response.data;
};

export const updateEmailGateway = async (id, payload) => {
  const response = await axiosInstance.put(`/email-gateways/${id}`, payload);
  return response.data;
};

export const deleteEmailGateway = async (id) => {
  const response = await axiosInstance.delete(`/email-gateways/${id}`);
  return response.data;
};

export const setDefaultEmailGateway = async (id) => {
  const response = await axiosInstance.put(`/email-gateways/${id}/default`);
  return response.data;
};

export const testSavedEmailGateway = async (id, testEmail) => {
  const response = await axiosInstance.post(`/email-gateways/${id}/test`, {
    testEmail,
  });
  return response.data;
};

export const testEmailGatewayConfig = async (payload) => {
  const response = await axiosInstance.post(
    "/email-gateways/test-config",
    payload,
  );
  return response.data;
};