import axiosInstance from "../../api/axiosInstance.js";

export const API_BASE_URL = axiosInstance.defaults.baseURL;

//  Meta 
export const getMetaStatus = () =>
  axiosInstance.get("/meta/status").then((r) => r.data);

export const getMetaAuthUrl = (appId) =>
  axiosInstance.get(`/meta/auth-url${appId ? `?appId=${appId}` : ""}`).then((r) => r.data);

export const getMetaApps = () =>
  axiosInstance.get("/meta/apps").then((r) => r.data);

export const saveMetaApp = (data) =>
  axiosInstance.post("/meta/apps", data).then((r) => r.data);

export const deleteMetaApp = (appId) =>
  axiosInstance.delete(`/meta/apps/${encodeURIComponent(appId)}`).then((r) => r.data);

export const disconnectMetaPage = (pageId) =>
  axiosInstance.delete(`/meta/pages/${encodeURIComponent(pageId)}`).then((r) => r.data);

//  Ad Leads 
export const getCampaigns = (pageIds) => {
  const qs = pageIds?.length ? `?pageIds=${pageIds.join(",")}` : "";
  return axiosInstance.get(`/ad-leads/campaigns${qs}`).then((r) => r.data);
};

export const getLeads = ({ search, page = 1, limit = 50, platform, status, pageIds } = {}) => {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (page) params.set("page", String(page));
  if (limit) params.set("limit", String(limit));
  if (platform) params.set("platform", platform);
  if (status) params.set("status", status);
  if (pageIds?.length) params.set("pageIds", pageIds.join(","));

  const qs = params.toString();
  return axiosInstance.get(`/ad-leads${qs ? `?${qs}` : ""}`).then((r) => r.data);
};

export const updateLeadStatus = (id, status) =>
  axiosInstance.patch(`/ad-leads/${id}/status`, { status }).then((r) => r.data);

export const deleteLead = (id) =>
  axiosInstance.delete(`/ad-leads/${id}`).then((r) => r.data);