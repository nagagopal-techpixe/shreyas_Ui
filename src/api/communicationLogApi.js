import axiosInstance from "./axiosInstance";

export const getCommunicationLogs = async ({
  page = 1,
  limit = 50,
  leadType = "",
  leadId = "",
  followUpId = "",
  channel = "",
  status = "",
} = {}) => {
  const response = await axiosInstance.get("/communication-logs", {
    params: {
      page,
      limit,
      leadType,
      leadId,
      followUpId,
      channel,
      status,
    },
  });

  return response.data;
};