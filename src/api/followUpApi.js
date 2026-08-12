import axiosInstance from "./axiosInstance";

export const getFollowUps = async ({
  page = 1,
  limit = 10,
  search = "",
  callStatus = "",
  reminderStatus = "",
  nextFollowUpDate = "",
  leadType = "",
} = {}) => {
  const response = await axiosInstance.get("/follow-ups", {
    params: {
      page,
      limit,
      search,
      callStatus,
      reminderStatus,
      nextFollowUpDate,
      leadType,
    },
  });

  return response.data;
};

export const getFollowUpSummary = async () => {
  const response = await axiosInstance.get("/follow-ups/summary");
  return response.data;
};

export const getTodayReminders = async () => {
  const response = await axiosInstance.get("/follow-ups/today-reminders");
  return response.data;
};

export const getLeadFollowUps = async (leadType, leadId) => {
  const response = await axiosInstance.get(
    `/follow-ups/lead/${leadType}/${leadId}`,
  );

  return response.data;
};

export const createFollowUp = async (data) => {
  const response = await axiosInstance.post("/follow-ups", data);
  return response.data;
};

export const updateFollowUp = async (id, data) => {
  const response = await axiosInstance.put(`/follow-ups/${id}`, data);
  return response.data;
};

export const completeFollowUp = async (id) => {
  const response = await axiosInstance.put(`/follow-ups/${id}/complete`);
  return response.data;
};

export const deleteFollowUp = async (id) => {
  const response = await axiosInstance.delete(`/follow-ups/${id}`);
  return response.data;
};