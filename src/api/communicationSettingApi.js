import axiosInstance from "./axiosInstance";

export const getCommunicationSettings = async () => {
  const response = await axiosInstance.get("/communication-settings");
  return response.data;
};

export const getCommunicationSettingByChannel = async (channel) => {
  const response = await axiosInstance.get(`/communication-settings/${channel}`);
  return response.data;
};

export const updateCommunicationSetting = async (channel, payload) => {
  const response = await axiosInstance.put(
    `/communication-settings/${channel}`,
    payload
  );
  return response.data;
};