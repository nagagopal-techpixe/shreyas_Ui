import axiosInstance from "./axiosInstance";

export const getWhatsAppGateways = async () => {
  const response = await axiosInstance.get("/whatsapp-gateways");
  return response.data;
};

export const createWhatsAppGateway = async (payload) => {
  const response = await axiosInstance.post(
    "/whatsapp-gateways",
    payload,
  );

  return response.data;
};

export const updateWhatsAppGateway = async (id, payload) => {
  const response = await axiosInstance.put(
    `/whatsapp-gateways/${id}`,
    payload,
  );

  return response.data;
};

export const deleteWhatsAppGateway = async (id) => {
  const response = await axiosInstance.delete(
    `/whatsapp-gateways/${id}`,
  );

  return response.data;
};

export const setDefaultWhatsAppGateway = async (id) => {
  const response = await axiosInstance.put(
    `/whatsapp-gateways/${id}/default`,
  );

  return response.data;
};

export const testWhatsAppGatewayConfig = async (payload) => {
  const response = await axiosInstance.post(
    "/whatsapp-gateways/test-config",
    payload,
  );

  return response.data;
};

export const testSavedWhatsAppGateway = async (id) => {
  const response = await axiosInstance.post(
    `/whatsapp-gateways/${id}/test`,
  );

  return response.data;
};

export const getWhatsAppMetaTemplates = async ({
  gatewayId = "",
  status = "APPROVED",
} = {}) => {
  const response = await axiosInstance.get(
    "/whatsapp-gateways/templates",
    {
      params: {
        ...(gatewayId ? { gatewayId } : {}),
        status,
      },
    },
  );

  return response.data;
};