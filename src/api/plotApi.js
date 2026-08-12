import axiosInstance from "./axiosInstance";

let plotsCache = [];
let plotsCacheLoaded = false;
let plotsRequestPromise = null;

export const getCachedPlots = () => {
  return plotsCacheLoaded ? plotsCache : [];
};

export const hasPlotsCache = () => {
  return plotsCacheLoaded && Array.isArray(plotsCache) && plotsCache.length > 0;
};

export const clearPlotsCache = () => {
  plotsCache = [];
  plotsCacheLoaded = false;
  plotsRequestPromise = null;
};

const normalizePlotsResponse = (payload) => {
  const data = payload?.data;

  const plots =
    data?.plots ||
    data?.data?.plots ||
    data?.data ||
    payload?.plots ||
    payload?.data ||
    [];

  const pagination =
    data?.pagination ||
    data?.data?.pagination ||
    payload?.pagination ||
    null;

  const summary =
    data?.summary ||
    data?.data?.summary ||
    payload?.summary ||
    null;

  return {
    plots: Array.isArray(plots) ? plots : [],
    pagination,
    summary,
  };
};

export const getPlots = async ({
  force = false,
  page = 1,
  limit = 10,
  search = "",
  status = "",
  facing = "",
} = {}) => {
  const hasFilters =
    String(search || "").trim() ||
    (status && status !== "All Status") ||
    (facing && facing !== "All Facing") ||
    Number(page) !== 1 ||
    Number(limit) !== 10;

  if (!force && !hasFilters && plotsCacheLoaded) {
    return {
      success: true,
      message: "Plots loaded from cache",
      data: plotsCache,
      plots: plotsCache,
      pagination: {
        page: 1,
        limit: 10,
        totalItems: plotsCache.length,
        totalPages: Math.max(Math.ceil(plotsCache.length / 10), 1),
      },
      fromCache: true,
    };
  }

  if (!force && !hasFilters && plotsRequestPromise) {
    return plotsRequestPromise;
  }

  const request = axiosInstance
    .get("/plots", {
      params: {
        page,
        limit,
        search,
        status: status === "All Status" ? "" : status,
        facing: facing === "All Facing" ? "" : facing,
      },
    })
    .then((response) => {
      const payload = response.data;
      const normalized = normalizePlotsResponse(payload);

      if (!hasFilters) {
        plotsCache = normalized.plots;
        plotsCacheLoaded = true;
      }

      return {
        ...payload,
        data: normalized.plots,
        plots: normalized.plots,
        pagination: normalized.pagination,
        summary: normalized.summary,
        fromCache: false,
      };
    })
    .finally(() => {
      if (!hasFilters) {
        plotsRequestPromise = null;
      }
    });

  if (!hasFilters) {
    plotsRequestPromise = request;
  }

  return request;
};

export const generatePlots = async () => {
  const response = await axiosInstance.post("/plots/generate");
  clearPlotsCache();
  return response.data;
};

export const resetAllPlotsAvailable = async () => {
  const response = await axiosInstance.put("/plots/reset-all-available");
  clearPlotsCache();
  return response.data;
};

export const createPlot = async (data) => {
  const response = await axiosInstance.post("/plots", data);
  clearPlotsCache();
  return response.data;
};

export const updatePlot = async (id, data) => {
  const response = await axiosInstance.put(`/plots/${id}`, data);
  clearPlotsCache();
  return response.data;
};

export const deletePlot = async (id) => {
  const response = await axiosInstance.delete(`/plots/${id}`);
  clearPlotsCache();
  return response.data;
};