import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import { getCommunicationLogs } from "../api/communicationLogApi";

import {
  getAutomationStatusDate,
  getAutomationStatusMeta,
  normalizeAutomationStatus,
} from "../utils/automationStatus";

const channelClasses = {
  EMAIL: "bg-purple-100 text-purple-700",
  WHATSAPP: "bg-emerald-100 text-emerald-700",
  SMS: "bg-sky-100 text-sky-700",
  CALL_REMINDER: "bg-orange-100 text-orange-700",
};

const formatDateTime = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const getLogsFromResponse = (result) => {
  if (
    Array.isArray(
      result?.data?.communicationLogs,
    )
  ) {
    return result.data.communicationLogs;
  }

  if (
    Array.isArray(
      result?.data?.data?.communicationLogs,
    )
  ) {
    return result.data.data.communicationLogs;
  }

  if (
    Array.isArray(result?.communicationLogs)
  ) {
    return result.communicationLogs;
  }

  if (Array.isArray(result?.data)) {
    return result.data;
  }

  return [];
};

const getLogSubject = (log = {}) => {
  return (
    log.subject ||
    log.templateName ||
    log.templateKey ||
    "-"
  );
};

const getLogMessage = (log = {}) => {
  const status = normalizeAutomationStatus(
    log.status,
  );

  if (
    status === "FAILED" &&
    log.errorMessage
  ) {
    return log.errorMessage;
  }

  return (
    log.message ||
    log.content ||
    log.eventType ||
    log.errorMessage ||
    "-"
  );
};

const CommunicationHistory = ({
  title = "Communication History",
  leadType = "",
  leadId = "",
  followUpId = "",

  /*
   * Set to 0 when automatic refresh is not required.
   */
  autoRefreshMs = 10000,
}) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] =
    useState(false);

  const [refreshing, setRefreshing] =
    useState(false);

  const fetchLogs = useCallback(
    async ({ silent = false } = {}) => {
      if (!leadId && !followUpId) {
        setLogs([]);
        return;
      }

      try {
        if (silent) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const result =
          await getCommunicationLogs({
            leadType,
            leadId,
            followUpId,
            page: 1,
            limit: 50,
          });

        setLogs(getLogsFromResponse(result));
      } catch (error) {
        console.error(
          "Communication logs fetch error:",
          error,
        );

        /*
         * Do not erase existing rows during a silent
         * polling failure.
         */
        if (!silent) {
          setLogs([]);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [leadType, leadId, followUpId],
  );

  useEffect(() => {
    fetchLogs();

    if (!autoRefreshMs || autoRefreshMs < 1000) {
      return undefined;
    }

    const intervalId = window.setInterval(
      () => {
        fetchLogs({
          silent: true,
        });
      },
      autoRefreshMs,
    );

    return () => {
      window.clearInterval(intervalId);
    };
  }, [fetchLogs, autoRefreshMs]);

  return (
    <div className="mt-6 rounded-2xl border border-[#E7E2D8] bg-white p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-[#0C1B3A]">
            {title}
          </h3>

          <p className="text-sm text-slate-500">
            Actual provider status for email,
            WhatsApp, SMS and call reminder
            activity.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchLogs()}
          disabled={loading || refreshing}
          className="mt-3 rounded-xl border border-[#C89B3C] px-4 py-2 text-sm font-semibold text-[#0C1B3A] hover:bg-[#F8F5EF] disabled:cursor-not-allowed disabled:opacity-60 sm:mt-0"
        >
          {refreshing
            ? "Refreshing..."
            : "Refresh"}
        </button>
      </div>

      {loading ? (
        <p className="mt-4 text-sm text-slate-500">
          Loading communication history...
        </p>
      ) : logs.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">
          No communication logs found.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead>
              <tr className="bg-[#F8F5EF] text-sm text-slate-500">
                <th className="rounded-l-2xl px-4 py-3 font-semibold">
                  Updated
                </th>

                <th className="px-4 py-3 font-semibold">
                  Channel
                </th>

                <th className="px-4 py-3 font-semibold">
                  Status
                </th>

                <th className="px-4 py-3 font-semibold">
                  To
                </th>

                <th className="px-4 py-3 font-semibold">
                  Subject / Template
                </th>

                <th className="rounded-r-2xl px-4 py-3 font-semibold">
                  Message / Result
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {logs.map((log, index) => {
                const channel = String(
                  log.channel || "-",
                ).toUpperCase();

                const channelKey =
                  channel.toLowerCase();

                const status =
                  normalizeAutomationStatus(
                    log.status,
                  );

                const statusMeta =
                  getAutomationStatusMeta(
                    status,
                    channelKey,
                  );

                const statusDate =
                  getAutomationStatusDate(log);

                return (
                  <tr
                    key={
                      log._id ||
                      log.id ||
                      `${channel}-${status}-${index}`
                    }
                    className="hover:bg-[#FBF8F2]"
                  >
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {formatDateTime(statusDate)}
                    </td>

                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          channelClasses[channel] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {channel}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-sm">
                      <div className="flex flex-col items-start gap-1">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${statusMeta.className}`}
                        >
                          {statusMeta.label}
                        </span>

                        {channel ===
                          "WHATSAPP" &&
                          status ===
                            "ACCEPTED" && (
                            <span className="text-[11px] text-slate-400">
                              Awaiting Meta delivery
                              callback
                            </span>
                          )}

                        {channel ===
                          "WHATSAPP" &&
                          status === "SENT" && (
                            <span className="text-[11px] text-slate-400">
                              Not delivered yet
                            </span>
                          )}
                      </div>
                    </td>

                    <td className="px-4 py-3 text-sm text-slate-600">
                      {log.to || "-"}
                    </td>

                    <td className="px-4 py-3 text-sm text-slate-600">
                      {getLogSubject(log)}
                    </td>

                    <td className="px-4 py-3 text-sm text-slate-600">
                      <div
                        className={`max-w-[320px] break-words ${
                          status === "FAILED"
                            ? "font-semibold text-red-600"
                            : ""
                        }`}
                        title={getLogMessage(log)}
                      >
                        {getLogMessage(log)}
                      </div>

                      {log.metaErrorCode && (
                        <p className="mt-1 text-xs font-semibold text-red-500">
                          Meta code:{" "}
                          {log.metaErrorCode}
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CommunicationHistory;