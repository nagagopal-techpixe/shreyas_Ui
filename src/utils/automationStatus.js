export const normalizeAutomationStatus = (status = "") => {
  return String(status || "PENDING")
    .trim()
    .toUpperCase();
};

const STATUS_META = {
  PENDING: {
    label: "Scheduled",
    phase: "pending",
    className: "bg-amber-100 text-amber-700",
  },

  ACCEPTED: {
    label: "Accepted by Meta",
    phase: "processing",
    className: "bg-sky-100 text-sky-700",
  },

  SENT: {
    label: "Sent",
    phase: "processing",
    className: "bg-blue-100 text-blue-700",
  },

  DELIVERED: {
    label: "Delivered",
    phase: "success",
    className: "bg-emerald-100 text-emerald-700",
  },

  READ: {
    label: "Read",
    phase: "success",
    className: "bg-violet-100 text-violet-700",
  },

  COMPLETED: {
    label: "Completed",
    phase: "success",
    className: "bg-emerald-100 text-emerald-700",
  },

  FAILED: {
    label: "Failed",
    phase: "failed",
    className: "bg-red-100 text-red-700",
  },

  UNDELIVERED: {
    label: "Undelivered",
    phase: "failed",
    className: "bg-red-100 text-red-700",
  },

  CANCELLED: {
    label: "Cancelled",
    phase: "cancelled",
    className: "bg-slate-200 text-slate-700",
  },

  SKIPPED: {
    label: "Skipped",
    phase: "cancelled",
    className: "bg-slate-100 text-slate-600",
  },
};

export const getAutomationStatusMeta = (
  status = "",
  channel = "",
) => {
  const normalizedStatus =
    normalizeAutomationStatus(status);

  const normalizedChannel = String(channel || "")
    .trim()
    .toLowerCase();

  const defaultMeta = {
    label: normalizedStatus.replaceAll("_", " "),
    phase: "unknown",
    className: "bg-slate-100 text-slate-700",
  };

  const meta = STATUS_META[normalizedStatus] || defaultMeta;

  if (
    normalizedStatus === "SENT" &&
    normalizedChannel === "whatsapp"
  ) {
    return {
      ...meta,
      label: "Sent to WhatsApp",
      phase: "processing",
      className: "bg-blue-100 text-blue-700",
    };
  }

  /*
   * Your current email backend considers SMTP acceptance as SENT.
   * Keep email SENT as a successful state until email bounce
   * callbacks are implemented.
   */
  if (
    normalizedStatus === "SENT" &&
    normalizedChannel === "email"
  ) {
    return {
      ...meta,
      label: "Sent",
      phase: "success",
      className: "bg-emerald-100 text-emerald-700",
    };
  }

  return meta;
};

export const isDeliveredAutomationStatus = (
  status = "",
  channel = "",
) => {
  const normalizedStatus =
    normalizeAutomationStatus(status);

  const normalizedChannel = String(channel || "")
    .trim()
    .toLowerCase();

  if (normalizedChannel === "whatsapp") {
    return ["DELIVERED", "READ"].includes(
      normalizedStatus,
    );
  }

  if (normalizedChannel === "email") {
    return [
      "SENT",
      "DELIVERED",
      "READ",
      "COMPLETED",
    ].includes(normalizedStatus);
  }

  return [
    "DELIVERED",
    "READ",
    "COMPLETED",
  ].includes(normalizedStatus);
};

export const countAutomationJobs = (
  jobs = [],
  channel = "",
) => {
  const finalJobs = Array.isArray(jobs) ? jobs : [];

  const delivered = finalJobs.filter((job) =>
    isDeliveredAutomationStatus(
      job?.status,
      channel,
    ),
  ).length;

  const accepted = finalJobs.filter(
    (job) =>
      normalizeAutomationStatus(job?.status) ===
      "ACCEPTED",
  ).length;

  const sent = finalJobs.filter(
    (job) =>
      normalizeAutomationStatus(job?.status) ===
      "SENT",
  ).length;

  const failed = finalJobs.filter((job) =>
    ["FAILED", "UNDELIVERED"].includes(
      normalizeAutomationStatus(job?.status),
    ),
  ).length;

  const pending = finalJobs.filter(
    (job) =>
      normalizeAutomationStatus(job?.status) ===
      "PENDING",
  ).length;

  const cancelled = finalJobs.filter((job) =>
    ["CANCELLED", "SKIPPED"].includes(
      normalizeAutomationStatus(job?.status),
    ),
  ).length;

  return {
    delivered,
    accepted,
    sent,
    failed,
    pending,
    cancelled,
    undelivered: finalJobs.length - delivered,
    total: finalJobs.length,
  };
};

export const getAutomationStatusDate = (
  item = {},
) => {
  const status = normalizeAutomationStatus(
    item.status,
  );

  if (status === "READ") {
    return (
      item.readAt ||
      item.statusUpdatedAt ||
      item.updatedAt
    );
  }

  if (status === "DELIVERED") {
    return (
      item.deliveredAt ||
      item.statusUpdatedAt ||
      item.updatedAt
    );
  }

  if (status === "FAILED") {
    return (
      item.failedAt ||
      item.statusUpdatedAt ||
      item.updatedAt
    );
  }

  if (status === "SENT") {
    return (
      item.sentAt ||
      item.statusUpdatedAt ||
      item.updatedAt
    );
  }

  if (status === "ACCEPTED") {
    return (
      item.acceptedAt ||
      item.statusUpdatedAt ||
      item.updatedAt
    );
  }

  return (
    item.statusUpdatedAt ||
    item.scheduledAt ||
    item.updatedAt ||
    item.createdAt
  );
};