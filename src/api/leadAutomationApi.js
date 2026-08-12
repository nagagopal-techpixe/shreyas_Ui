import axiosInstance from "./axiosInstance";

export const getEmailLeadAutomationSetting = async () => {
  const response = await axiosInstance.get("/lead-automation/email");
  return response.data;
};

export const updateEmailLeadAutomationSetting = async (payload) => {
  const response = await axiosInstance.put("/lead-automation/email", payload);
  return response.data;
};

export const processEmailLeadAutomationNow = async () => {
  const response = await axiosInstance.post(
    "/lead-automation/email/process-now",
  );
  return response.data;
};

export const getUserEmailAutomationTrack = async (userId) => {
  const response = await axiosInstance.get(
    `/lead-automation/email/jobs/${userId}`,
  );

  return response.data;
};

export const getWhatsAppLeadAutomationSetting = async () => {
  const response = await axiosInstance.get("/lead-automation/whatsapp");

  return response.data;
};

export const updateWhatsAppLeadAutomationSetting = async (payload) => {
  const response = await axiosInstance.put(
    "/lead-automation/whatsapp",
    payload,
  );

  return response.data;
};

export const getUserWhatsAppAutomationTrack = async (userId) => {
  const response = await axiosInstance.get(
    `/lead-automation/whatsapp/jobs/${userId}`,
  );

  return response.data;
};
export const uploadWhatsAppAutomationMedia = async ({
  file,
  format,
}) => {
  if (!file) {
    throw new Error("Please select a media file.");
  }

  const formData = new FormData();

  formData.append("file", file);
  formData.append("format", format);

  const response = await axiosInstance.post(
    "/lead-automation/whatsapp/media",
    formData,
  );

  return response.data;
};