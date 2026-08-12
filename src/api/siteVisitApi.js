import axiosInstance from "./axiosInstance";

export const getSiteVisits = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
  executive = "",
} = {}) => {
  const response = await axiosInstance.get("/site-visits", {
    params: {
      page,
      limit,
      search,
      status: status === "All Status" ? "" : status,
      executive: executive === "All Executives" ? "" : executive,
    },
  });

  return response.data;
};

export const createSiteVisit = async (data) => {
  const response = await axiosInstance.post("/site-visits", data);
  return response.data;
};


export const updateSiteVisit = async (id, data) => {
  const response = await axiosInstance.put(`/site-visits/${id}`, data);
  return response.data;
};

export const completeSiteVisit = async (id) => {
  const response = await axiosInstance.put(`/site-visits/${id}/complete`);
  return response.data;
};

export const deleteSiteVisit = async (id) => {
  const response = await axiosInstance.delete(`/site-visits/${id}`);
  return response.data;
};

export const getSiteVisitAvailability = async ({
  date,
  employeeId,
  roleUserId,
}) => {
  const response = await axiosInstance.get("/site-visits/availability", {
    params: {
      date,
      employeeId,
      roleUserId,
    },
  });

  return response.data;
};