import axiosInstance from "../../api/axiosInstance";


export const getWebhooks = () =>
  axiosInstance.get("/ad-leads/webhooks").then((r) => r.data);

export const createWebhook = (data) =>
  axiosInstance.post("/ad-leads/webhooks", data).then((r) => r.data);

export const updateWebhook = (id, data) =>
  axiosInstance.patch(`/ad-leads/webhooks/${id}`, data).then((r) => r.data);

export const deleteWebhook = (id) =>
  axiosInstance.delete(`/ad-leads/webhooks/${id}`).then((r) => r.data);