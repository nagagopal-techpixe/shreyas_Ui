const AUTO_REFRESH_EVENT = "soc-auto-refresh";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

let eventSource = null;
let started = false;
let reconnectTimer = null;
let lastEmitMap = {};

const REALTIME_ENABLED = import.meta.env.VITE_REALTIME_ENABLED === "true";

// Keep local auto-refresh OFF by default.
// This prevents dashboard blinking from local triggerAutoRefresh events.
const LOCAL_AUTO_REFRESH_ENABLED =
  import.meta.env.VITE_LOCAL_AUTO_REFRESH === "true";

export const emitAutoRefresh = (resource = "all") => {
  if (!REALTIME_ENABLED && !LOCAL_AUTO_REFRESH_ENABLED) {
    return;
  }

  const now = Date.now();
  const lastEmitTime = lastEmitMap[resource] || 0;

  if (now - lastEmitTime < 1000) {
    return;
  }

  lastEmitMap[resource] = now;

  window.dispatchEvent(
    new CustomEvent(AUTO_REFRESH_EVENT, {
      detail: {
        resource,
        updatedAt: now,
      },
    })
  );
};

export const triggerAutoRefresh = emitAutoRefresh;

export const shouldRefreshResource = (event = {}, resources = []) => {
  const resource = event.resource || event.detail?.resource || "all";

  return (
    resource === "all" ||
    resources.includes(resource) ||
    resources.includes("all")
  );
};

export const stopRealtimeAutoRefresh = () => {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  if (eventSource) {
    eventSource.close();
    eventSource = null;
  }

  started = false;
};

export const startRealtimeAutoRefresh = () => {
  if (!REALTIME_ENABLED) {
    return;
  }

  if (started || eventSource) return;

  started = true;

  try {
    eventSource = new EventSource(`${API_BASE_URL}/realtime/events`);

    eventSource.onmessage = (message) => {
      try {
        const data = JSON.parse(message.data || "{}");
        const resource = data.resource;

        if (!resource || resource === "ping" || resource === "connected") {
          return;
        }

        emitAutoRefresh(resource);
      } catch (error) {
        console.error("Realtime event parse failed:", error);
      }
    };

    eventSource.onerror = () => {
      stopRealtimeAutoRefresh();

      reconnectTimer = setTimeout(() => {
        startRealtimeAutoRefresh();
      }, 10000);
    };
  } catch (error) {
    console.error("Realtime connection failed:", error);
    stopRealtimeAutoRefresh();
  }
};

export const listenAutoRefresh = (callback) => {
  if (!REALTIME_ENABLED && !LOCAL_AUTO_REFRESH_ENABLED) {
    return () => {};
  }

  startRealtimeAutoRefresh();

  const handler = (event) => {
    callback(event.detail || {});
  };

  window.addEventListener(AUTO_REFRESH_EVENT, handler);

  return () => {
    window.removeEventListener(AUTO_REFRESH_EVENT, handler);
  };
};