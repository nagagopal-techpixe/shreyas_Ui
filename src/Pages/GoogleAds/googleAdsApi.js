import axiosInstance from "../../api/axiosInstance"


export const getGoogleAdsStatus = () =>
  axiosInstance.get("/google-ads/status").then((r) => r.data);

export const getGoogleAdsAuthUrl = (clientId) =>
  axiosInstance.get(`/google-ads/auth-url${clientId ? `?clientId=${encodeURIComponent(clientId)}` : ""}`).then((r) => r.data);

export const saveGoogleAdsApp = (data) =>
  axiosInstance.post("/google-ads/apps", data).then((r) => r.data);

export const getGoogleAdsApps = () =>
  axiosInstance.get("/google-ads/apps").then((r) => r.data);

export const deleteAdAccount = (clientId) =>
  axiosInstance.delete(`/google-ads/apps/${encodeURIComponent(clientId)}`).then((r) => r.data);


export const getGoogleAdsCampaigns = (customerId) => {
  const qs = customerId ? `?customerId=${encodeURIComponent(customerId)}` : "";
  return axiosInstance.get(`/google-ads-leads/campaigns${qs}`).then((r) => r.data);
};

export const getGoogleAdsLeads = ({ search, page = 1, limit = 50, platform, status, customerId } = {}) => {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (page) params.set("page", String(page));
  if (limit) params.set("limit", String(limit));
  if (platform) params.set("platform", platform);
  if (status) params.set("status", status);
  if (customerId) params.set("customerId", customerId);
  const qs = params.toString();
  return axiosInstance.get(`/google-ads-leads${qs ? `?${qs}` : ""}`).then((r) => r.data);
};

export const updateGoogleAdsLeadStatus = (id, status) =>
  axiosInstance.patch(`/google-ads-leads/${id}/status`, { status }).then((r) => r.data);

export const deleteGoogleAdsLead = (id) =>
  axiosInstance.delete(`/google-ads-leads/${id}`).then((r) => r.data);