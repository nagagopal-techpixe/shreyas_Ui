import axiosInstance from "./axiosInstance";

export const getBrochureDownloads = async ({
  page = 1,
  limit = 10,
  search = "",
} = {}) => {
  const response = await axiosInstance.get(
    "/brochure-downloads",
    {
      params: {
        page,
        limit,
        search,
      },
    },
  );

  return response.data;
};

export const deleteBrochureDownload = async (id) => {
  const response = await axiosInstance.delete(
    `/brochure-downloads/${id}`,
  );

  return response.data;
};