import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  getUserEmailAutomationTrack,
  getUserWhatsAppAutomationTrack,
  getEmailLeadAutomationSetting,
  getWhatsAppLeadAutomationSetting,
} from "../../api/leadAutomationApi";
import {
  ArrowLeft,
  Bot,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Mail,
  MapPinned,
  MessageSquare,
  Phone,
  PhoneCall,
  UserRound,
  Clock,
  ArrowRight,
} from "lucide-react";

import { getUserById } from "../../api/userApi";
import {
  countAutomationJobs,
  getAutomationStatusMeta,
  isDeliveredAutomationStatus,
  normalizeAutomationStatus,
} from "../../utils/automationStatus";

const INDIA_TIME_ZONE = "Asia/Kolkata";

const formatIndianDate = (dateValue = "") => {
  if (!dateValue) return "-";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return dateValue;

  return date.toLocaleDateString("en-IN", {
    timeZone: INDIA_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatIndianTime = (timeValue = "") => {
  if (!timeValue) return "-";

  const [hourValue, minuteValue] = String(timeValue).split(":");
  let hour = Number(hourValue);
  const minute = minuteValue || "00";

  if (Number.isNaN(hour)) return timeValue;

  const period = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;

  return `${String(hour).padStart(2, "0")}:${minute} ${period} IST`;
};

const formatIndianDateTime = (dateValue = "") => {
  if (!dateValue) return "-";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "-";

  return `${date.toLocaleString("en-IN", {
    timeZone: INDIA_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  })} IST`;
};

const getNotificationStatus = (item = {}, channel = "email") => {
  const directKey = channel === "whatsapp" ? "whatsappStatus" : "emailStatus";

  return String(
    item.notifications?.[channel]?.status || item[directKey] || "PENDING",
  ).toUpperCase();
};

const normalizeUser = (item = {}) => ({
  id: item._id || item.id || "",
  name: item.name || "",
  phone: item.phone || "",
  email: item.email || item.gmail || item.emailId || "",

  plotId: item.plotId?._id || item.plotId || "",
  plotNo: item.plotNo || item.plotId?.plotNo || "",
  plotSize:
    item.plotSize ||
    (item.plotId
      ? `${item.plotId.plotNo} - ${item.plotId.size} Sq.Yds - ${item.plotId.facing}`
      : ""),

  registration: item.registration || item.registrationDate || "",
  status: item.status || "Pending Verification",

  visitExecutive:
    item.visitExecutive ||
    item.latestSiteVisit?.assignedEmployee?.employeeName ||
    item.latestSiteVisit?.executive ||
    item.assignedEmployee?.employeeName ||
    item.executive ||
    "",

  visitExecutiveEmployeeId:
    item.visitExecutiveEmployeeId ||
    item.latestSiteVisit?.assignedEmployee?.employeeId ||
    item.assignedEmployee?.employeeId ||
    "",

  visitExecutiveRole:
    item.visitExecutiveRole ||
    item.latestSiteVisit?.assignedEmployee?.role ||
    item.assignedEmployee?.role ||
    "",

  scheduledBy:
    item.scheduledBy ||
    item.latestSiteVisit?.scheduledByEmployee?.employeeName ||
    item.scheduledByEmployee?.employeeName ||
    "",

  scheduledByEmployeeId:
    item.scheduledByEmployeeId ||
    item.latestSiteVisit?.scheduledByEmployee?.employeeId ||
    item.scheduledByEmployee?.employeeId ||
    "",

  scheduledByRole:
    item.scheduledByRole ||
    item.latestSiteVisit?.scheduledByEmployee?.role ||
    item.scheduledByEmployee?.role ||
    "",

  visitDate: item.visitDate || item.latestSiteVisit?.date || "",
  visitTime: item.visitTime || item.latestSiteVisit?.time || "",

  notifications: item.notifications || {},
  emailStatus: getNotificationStatus(item, "email"),
  whatsappStatus: getNotificationStatus(item, "whatsapp"),
  smsStatus: item.notifications?.sms?.status || item.smsStatus || "PENDING",
  callStatus:
    item.notifications?.call?.status ||
    item.notifications?.agentcall?.status ||
    item.callStatus ||
    "PENDING",
});

const leadStatusClasses = {
  "Pending Verification": "bg-amber-100 text-amber-700",

  Verified: "bg-sky-100 text-sky-700",

  Scheduled: "bg-emerald-100 text-emerald-700",

  Cancelled: "bg-red-100 text-red-700",
};

const StatusBadge = ({ status, channel = "" }) => {
  if (!channel) {
    return (
      <span
        className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${
          leadStatusClasses[status] || "bg-slate-100 text-slate-700"
        }`}
      >
        {status || "Pending"}
      </span>
    );
  }

  const statusMeta = getAutomationStatusMeta(status, channel);

  return (
    <span
      className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${statusMeta.className}`}
    >
      {statusMeta.label}
    </span>
  );
};

const InfoCard = ({ icon: Icon, label, value }) => {
  return (
    <div className="rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#0C1B3A]/10 text-[#0C1B3A]">
          <Icon size={20} />
        </div>

        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {label}
          </p>
          <p className="mt-1 break-words text-base font-bold text-[#0C1B3A]">
            {value || "-"}
          </p>
        </div>
      </div>
    </div>
  );
};

const getFollowUpSteps = (channelKey) => {
  const followUps = {
    email: [
      {
        id: 1,
        title: "Email Follow-Up 1",
        status: "DELIVERED",
      },
      {
        id: 2,
        title: "Email Follow-Up 2",
        status: "DELIVERED",
      },
      {
        id: 3,
        title: "Email Follow-Up 3",
        status: "UNDELIVERED",
      },
      {
        id: 4,
        title: "Email Follow-Up 4",
        status: "UNDELIVERED",
      },
    ],
    sms: [
      {
        id: 1,
        title: "SMS Follow-Up 1",
        status: "DELIVERED",
      },
      {
        id: 2,
        title: "SMS Follow-Up 2",
        status: "DELIVERED",
      },
      {
        id: 3,
        title: "SMS Follow-Up 3",
        status: "UNDELIVERED",
      },
      {
        id: 4,
        title: "SMS Follow-Up 4",
        status: "UNDELIVERED",
      },
    ],
    call: [
      {
        id: 1,
        title: "AI Call Follow-Up 1",
        status: "DELIVERED",
      },
      {
        id: 2,
        title: "AI Call Follow-Up 2",
        status: "DELIVERED",
      },
      {
        id: 3,
        title: "AI Call Follow-Up 3",
        status: "UNDELIVERED",
      },
      {
        id: 4,
        title: "AI Call Follow-Up 4",
        status: "UNDELIVERED",
      },
    ],
  };

  return followUps[channelKey] || [];
};

const ChannelCard = ({
  icon: Icon,
  title,
  deliveredCount = 0,
  undeliveredCount = 0,
  inProgressCount = 0,
  failedCount = 0,
  positiveLabel = "Delivered",
  showStatusBreakdown = false,
  active,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative w-full rounded-2xl border p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
        active ? "border-[#C89B3C] bg-[#F8F0DC]" : "border-transparent bg-white"
      }`}
    >
      {active && (
        <CheckCircle2
          size={18}
          className="absolute right-4 top-4 text-[#C89B3C]"
        />
      )}

      <div
        className={`grid h-10 w-10 place-items-center rounded-xl ${
          active ? "bg-[#E7B73F] text-[#0C1B3A]" : "bg-slate-100 text-slate-500"
        }`}
      >
        <Icon size={19} />
      </div>

      <h4 className="mt-4 font-bold text-[#0C1B3A]">{title}</h4>

      <div className="mt-3 flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">
            {positiveLabel}
          </span>

          <span className="text-sm font-bold text-green-600">
            {deliveredCount}
          </span>
        </div>

        {showStatusBreakdown ? (
          <>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                In Progress
              </span>

              <span className="text-sm font-bold text-sky-600">
                {inProgressCount}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Failed / Stopped
              </span>

              <span className="text-sm font-bold text-red-600">
                {failedCount}
              </span>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Not Delivered
            </span>

            <span className="text-sm font-bold text-red-600">
              {undeliveredCount}
            </span>
          </div>
        )}
      </div>
    </button>
  );
};

const WorkflowVisualization = ({ channelKey, followUps }) => {
  const channelLabels = {
    whatsapp: "WhatsApp",
    email: "Email",
    sms: "SMS",
    call: "AI Call",
  };

  const channelIcon = {
    whatsapp: MessageSquare,
    email: Mail,
    sms: Phone,
    call: Bot,
  };

  const Icon = channelIcon[channelKey] || MessageSquare;

  const label = channelLabels[channelKey] || "WhatsApp";

  const getStepClasses = (status = "") => {
    const statusMeta = getAutomationStatusMeta(status, channelKey);

    if (statusMeta.phase === "success") {
      return {
        box: "border-emerald-500 bg-emerald-50",
        line: "bg-emerald-400",
        arrow: "text-emerald-500",
        icon: "text-emerald-700",
        text: "text-emerald-800",
      };
    }

    if (statusMeta.phase === "processing") {
      return {
        box: "border-sky-500 bg-sky-50",
        line: "bg-sky-400",
        arrow: "text-sky-500",
        icon: "text-sky-700",
        text: "text-sky-800",
      };
    }

    if (statusMeta.phase === "pending") {
      return {
        box: "border-amber-500 bg-amber-50",
        line: "bg-amber-400",
        arrow: "text-amber-500",
        icon: "text-amber-700",
        text: "text-amber-800",
      };
    }

    if (statusMeta.phase === "cancelled") {
      return {
        box: "border-slate-400 bg-slate-50",
        line: "bg-slate-300",
        arrow: "text-slate-400",
        icon: "text-slate-600",
        text: "text-slate-700",
      };
    }

    return {
      box: "border-red-500 bg-red-50",
      line: "bg-red-400",
      arrow: "text-red-500",
      icon: "text-red-700",
      text: "text-red-800",
    };
  };

  const allCompleted =
    followUps.length > 0 &&
    followUps.every((followUp) =>
      isDeliveredAutomationStatus(followUp.status, channelKey),
    );

  const hasFailed = followUps.some(
    (followUp) =>
      getAutomationStatusMeta(followUp.status, channelKey).phase === "failed",
  );

  const finalLabel = allCompleted
    ? "Completed"
    : hasFailed
      ? "Stopped"
      : "In Progress";

  const finalClasses = allCompleted
    ? "border-emerald-700 bg-emerald-700"
    : hasFailed
      ? "border-red-700 bg-red-700"
      : "border-slate-400 bg-slate-500";

  return (
    <div className="mb-10">
      <h3 className="mb-4 text-lg font-bold text-gray-900">
        Workflow Visualization
      </h3>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-[#F8F7F4] p-6">
        <div className="flex min-w-max items-center pb-2">
          <div className="flex h-12 w-24 items-center justify-center rounded-xl border-2 border-gray-300 bg-white shadow-sm">
            <span className="text-xs font-bold text-gray-700">
              Lead Created
            </span>
          </div>

          {followUps.map((followUp, index) => {
            const stepClasses = getStepClasses(followUp.status);

            const stepNumber = followUp.stepNo || followUp.id || index + 1;

            const statusMeta = getAutomationStatusMeta(
              followUp.status,
              channelKey,
            );

            return (
              <React.Fragment key={followUp.id || index}>
                <div
                  className={`flex h-0.5 w-16 items-center justify-center ${stepClasses.line}`}
                >
                  <ArrowRight size={14} className={stepClasses.arrow} />
                </div>

                <div
                  className={`flex min-h-12 w-32 items-center justify-center gap-2 rounded-xl border-2 px-2 py-2 shadow-sm ${stepClasses.box}`}
                  title={`${label} ${stepNumber} - ${statusMeta.label}`}
                >
                  <Icon size={14} className={stepClasses.icon} />

                  <div className="text-center">
                    <span
                      className={`block text-xs font-bold ${stepClasses.text}`}
                    >
                      {label} {stepNumber}
                    </span>

                    <span
                      className={`block text-[9px] font-bold ${stepClasses.text}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>
                </div>
              </React.Fragment>
            );
          })}

          <div className="flex h-0.5 w-16 items-center justify-center bg-gray-300">
            <ArrowRight size={14} className="text-gray-400" />
          </div>

          <div
            className={`flex h-12 w-24 items-center justify-center rounded-xl border-2 shadow-sm ${finalClasses}`}
          >
            <span className="text-xs font-bold text-white">{finalLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const LeadDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [lead, setLead] = useState(
    location.state?.user ? normalizeUser(location.state.user) : null,
  );

  const [selectedChannel, setSelectedChannel] = useState(null);
  const [expandedChannel, setExpandedChannel] = useState(null);

  const [loading, setLoading] = useState(!location.state?.user);

  const [emailTrack, setEmailTrack] = useState({
    delivered: 0,
    undelivered: 0,
    total: 0,
    jobs: [],
  });

  const [emailTrackLoading, setEmailTrackLoading] = useState(false);

  const [whatsappTrack, setWhatsappTrack] = useState({
    accepted: 0,
    sent: 0,
    delivered: 0,
    read: 0,
    failed: 0,
    pending: 0,
    cancelled: 0,
    skipped: 0,
    undelivered: 0,
    total: 0,
    jobs: [],
  });

  const [whatsappTrackLoading, setWhatsappTrackLoading] = useState(false);

  const [automationChannelStatus, setAutomationChannelStatus] = useState({
    email: false,
    whatsapp: false,
    sms: false,
    call: false,
  });

  const [automationSettingsLoading, setAutomationSettingsLoading] =
    useState(true);

  useEffect(() => {
    const fetchLead = async () => {
      if (lead || !id) return;

      try {
        setLoading(true);

        const result = await getUserById(id);
        const data =
          result?.data?.user || result?.data || result?.user || result;

        setLead(normalizeUser(data));
      } catch (error) {
        console.error("Lead details fetch failed:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLead();
  }, [id, lead]);

  useEffect(() => {
    const fetchEmailAutomationTrack = async () => {
      const leadId = lead?.id || id;

      if (!leadId) return;

      try {
        setEmailTrackLoading(true);

        const result = await getUserEmailAutomationTrack(leadId);

        setEmailTrack(
          result.data || {
            delivered: 0,
            undelivered: 0,
            total: 0,
            jobs: [],
          },
        );
      } catch (error) {
        console.error("Email automation track fetch failed:", error);

        setEmailTrack({
          delivered: 0,
          undelivered: 0,
          total: 0,
          jobs: [],
        });
      } finally {
        setEmailTrackLoading(false);
      }
    };

    fetchEmailAutomationTrack();
  }, [lead?.id, id]);

  useEffect(() => {
    let isMounted = true;

    const fetchWhatsAppAutomationTrack = async ({ silent = false } = {}) => {
      const leadId = lead?.id || id;

      if (!leadId) return;

      try {
        if (!silent) {
          setWhatsappTrackLoading(true);
        }

        const result = await getUserWhatsAppAutomationTrack(leadId);

        const payload = result?.data?.data || result?.data || result;

        if (!isMounted) return;

        setWhatsappTrack({
          accepted: payload?.accepted || 0,

          sent: payload?.sent || 0,

          delivered: payload?.delivered || 0,

          read: payload?.read || 0,

          failed: payload?.failed || 0,

          pending: payload?.pending || 0,

          cancelled: payload?.cancelled || 0,

          skipped: payload?.skipped || 0,

          undelivered: payload?.undelivered || 0,

          total: payload?.total || 0,

          jobs: Array.isArray(payload?.jobs) ? payload.jobs : [],
        });
      } catch (error) {
        console.error("WhatsApp automation track fetch failed:", error);

        if (!silent && isMounted) {
          setWhatsappTrack({
            accepted: 0,
            sent: 0,
            delivered: 0,
            read: 0,
            failed: 0,
            pending: 0,
            cancelled: 0,
            skipped: 0,
            undelivered: 0,
            total: 0,
            jobs: [],
          });
        }
      } finally {
        if (!silent && isMounted) {
          setWhatsappTrackLoading(false);
        }
      }
    };

    fetchWhatsAppAutomationTrack();

    const intervalId = window.setInterval(() => {
      fetchWhatsAppAutomationTrack({
        silent: true,
      });
    }, 10000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [lead?.id, id]);

  useEffect(() => {
    const fetchAutomationSettings = async () => {
      try {
        setAutomationSettingsLoading(true);

        const [emailResult, whatsappResult] = await Promise.allSettled([
          getEmailLeadAutomationSetting(),
          getWhatsAppLeadAutomationSetting(),
        ]);

        const emailSetting =
          emailResult.status === "fulfilled"
            ? emailResult.value?.data || null
            : null;

        const whatsappSetting =
          whatsappResult.status === "fulfilled"
            ? whatsappResult.value?.data || null
            : null;

        setAutomationChannelStatus({
          email: Boolean(emailSetting?.isEnabled),
          whatsapp: Boolean(whatsappSetting?.isEnabled),

          sms: false,
          call: false,
        });
      } catch (error) {
        console.error("Automation settings fetch failed:", error);

        setAutomationChannelStatus({
          email: false,
          whatsapp: false,
          sms: false,
          call: false,
        });
      } finally {
        setAutomationSettingsLoading(false);
      }
    };

    fetchAutomationSettings();
  }, []);

  const getDeliveryCounts = (channelKey) => {
    if (channelKey === "email") {
      return countAutomationJobs(emailTrack.jobs, "email");
    }

    if (channelKey === "whatsapp") {
      return countAutomationJobs(whatsappTrack.jobs, "whatsapp");
    }

    const steps = getFollowUpSteps(channelKey);

    return countAutomationJobs(steps, channelKey);
  };

  if (loading) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-slate-600 shadow-sm">
        Loading lead details...
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-slate-600 shadow-sm">
        Lead details not found.
      </div>
    );
  }

  const whatsappCounts = getDeliveryCounts("whatsapp");
  const emailCounts = getDeliveryCounts("email");
  const smsCounts = getDeliveryCounts("sms");
  const callCounts = getDeliveryCounts("call");

  const whatsappInProgressCount =
    Number(whatsappTrack.pending || 0) +
    Number(whatsappTrack.accepted || 0) +
    Number(whatsappTrack.sent || 0);

  const whatsappFailedCount =
    Number(whatsappTrack.failed || 0) +
    Number(whatsappTrack.cancelled || 0) +
    Number(whatsappTrack.skipped || 0);

  const allChannels = [
    {
      key: "whatsapp",
      title: "WhatsApp",
      icon: MessageSquare,

      positiveLabel: "Delivered",

      deliveredCount: whatsappCounts.delivered,

      inProgressCount: whatsappInProgressCount,

      failedCount: whatsappFailedCount,

      showStatusBreakdown: true,

      visible:
        automationChannelStatus.whatsapp || whatsappTrack.jobs.length > 0,
    },

    {
      key: "email",
      title: "Gmail",
      icon: Mail,
      positiveLabel: "Sent",
      deliveredCount: emailCounts.delivered,
      undeliveredCount: emailCounts.undelivered,

      visible: automationChannelStatus.email || emailTrack.jobs.length > 0,
    },

    {
      key: "sms",
      title: "SMS",
      icon: Phone,
      positiveLabel: "Delivered",
      deliveredCount: smsCounts.delivered,
      undeliveredCount: smsCounts.undelivered,
      visible: automationChannelStatus.sms,
    },

    {
      key: "call",
      title: "AI Calling Agent",
      icon: Bot,
      positiveLabel: "Completed",
      deliveredCount: callCounts.delivered,
      undeliveredCount: callCounts.undelivered,
      visible: automationChannelStatus.call,
    },
  ];
  const channels = allChannels
    .filter((channel) => channel.visible)
    .map((channel) => ({
      ...channel,
      active: selectedChannel === channel.key,
    }));
  const selectedChannelData = channels.find(
    (channel) => channel.key === selectedChannel,
  );

  const channelGridClass =
    channels.length === 1
      ? "md:grid-cols-1"
      : channels.length === 2
        ? "md:grid-cols-2"
        : channels.length === 3
          ? "md:grid-cols-3"
          : "md:grid-cols-2 xl:grid-cols-4";

  const emailFollowUpSteps = emailTrack.jobs.map((job) => ({
    id: job.id || job._id || `email-step-${job.step}`,
    stepNo: job.step,
    title: `Email Follow-Up ${job.step}`,
    status: job.status || "PENDING",
    subject: job.subject || "",
    content: job.content || "",
    to: job.to || "",
    scheduledAt: job.scheduledAt || "",
    sentAt: job.sentAt || "",
    errorMessage: job.errorMessage || "",
    attempts: job.attempts || 0,
  }));

  const whatsappFollowUpSteps = whatsappTrack.jobs.map((job) => ({
    id: job.id || job._id || `whatsapp-step-${job.step}`,

    stepNo: job.step,

    title: `WhatsApp Follow-Up ${job.step}`,

    status: job.status || "PENDING",

    metaStatus: job.metaStatus || "",

    templateId: job.templateId || "",

    templateName: job.templateName || "",

    templateLanguage: job.templateLanguage || "en_US",

    templateCategory: job.templateCategory || "",

    content: job.content || "",

    to: job.to || "",

    messageId: job.messageId || "",

    scheduledAt: job.scheduledAt || "",

    acceptedAt: job.acceptedAt || "",

    sentAt: job.sentAt || "",

    deliveredAt: job.deliveredAt || "",

    readAt: job.readAt || "",

    failedAt: job.failedAt || "",

    statusUpdatedAt: job.statusUpdatedAt || "",

    metaErrorCode: job.metaErrorCode || "",

    metaErrorTitle: job.metaErrorTitle || "",

    metaErrorDetails: job.metaErrorDetails || "",

    errorMessage: job.errorMessage || "",

    attempts: job.attempts || 0,
  }));

  const followUpSteps =
    selectedChannel === "email"
      ? emailFollowUpSteps
      : selectedChannel === "whatsapp"
        ? whatsappFollowUpSteps
        : selectedChannel
          ? getFollowUpSteps(selectedChannel)
          : [];

  const selectedTrackLoading =
    selectedChannel === "email"
      ? emailTrackLoading
      : selectedChannel === "whatsapp"
        ? whatsappTrackLoading
        : false;

  const toggleChannel = (channelKey) => {
    if (expandedChannel === channelKey) {
      setSelectedChannel(null);
      setExpandedChannel(null);
      return;
    }

    setSelectedChannel(channelKey);
    setExpandedChannel(channelKey);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="w-full flex-1">
          <div className="rounded-[2rem] bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#0C1B3A] p-8 text-white shadow-xl">
            <button
              onClick={() => navigate(-1)}
              className="mb-6 inline-flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <ArrowLeft size={17} />
              Back
            </button>

            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-white/70">
                  Lead Details
                </p>

                <h2 className="mt-2 text-4xl font-bold tracking-tight">
                  {lead.name}
                </h2>

                <p className="mt-3 text-white/70">
                  Full customer profile, selected plot, site visit details and
                  automation channel status.
                </p>
              </div>

              <StatusBadge status={lead.status} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
        <h3 className="text-xl font-bold text-[#0C1B3A]">Lead Information</h3>

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <InfoCard icon={UserRound} label="Full Name" value={lead.name} />
          <InfoCard icon={PhoneCall} label="Phone Number" value={lead.phone} />
          <InfoCard
            icon={MapPinned}
            label="Selected Plot"
            value={lead.plotNo || "General Enquiry"}
          />
          <InfoCard
            icon={MapPinned}
            label="Plot Size"
            value={lead.plotSize || "No plot selected"}
          />
          <InfoCard
            icon={CalendarDays}
            label="Registration Date"
            value={formatIndianDate(lead.registration)}
          />
          <InfoCard
            icon={UserRound}
            label="Visit Executive"
            value={
              lead.visitExecutive
                ? `${lead.visitExecutive}${
                    lead.visitExecutiveEmployeeId
                      ? ` · ${lead.visitExecutiveEmployeeId}`
                      : ""
                  }`
                : "-"
            }
          />
          <InfoCard
            icon={UserRound}
            label="Scheduled By"
            value={
              lead.scheduledBy
                ? `${lead.scheduledBy}${
                    lead.scheduledByEmployeeId
                      ? ` · ${lead.scheduledByEmployeeId}`
                      : ""
                  }`
                : "-"
            }
          />
          <InfoCard
            icon={Clock3}
            label="Visit Schedule"
            value={
              lead.visitDate || lead.visitTime
                ? `${formatIndianDate(lead.visitDate)}, ${formatIndianTime(
                    lead.visitTime,
                  )}`
                : "Pending"
            }
          />
        </div>
      </div>

      <div>
        <h3 className="mb-4 text-base font-bold text-[#0C1B3A]">
          Automation Channels
        </h3>

        {automationSettingsLoading &&
        emailTrackLoading &&
        whatsappTrackLoading ? (
          <div className="rounded-2xl border border-[#E7E2D8] bg-white p-5 text-sm font-medium text-slate-500 shadow-sm">
            Loading enabled automation channels...
          </div>
        ) : channels.length > 0 ? (
          <div className={`grid gap-4 ${channelGridClass}`}>
            {channels.map((channel) => (
              <ChannelCard
                key={channel.key}
                {...channel}
                onClick={() => toggleChannel(channel.key)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E7E2D8] bg-white p-5 text-sm font-medium text-slate-500 shadow-sm">
            No automation channels are enabled for this lead.
          </div>
        )}

        {expandedChannel && selectedChannelData && (
          <div className="mt-6 rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h4 className="text-lg font-bold text-[#0C1B3A]">
                  {selectedChannelData?.title} Automation Flow
                </h4>
                <p className="text-sm text-slate-500">
                  {selectedChannelData?.title} automation flow for this lead
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="mb-3 text-xs font-semibold uppercase text-slate-400">
                Follow-up Steps
              </p>

              <div className="divide-y divide-[#E7E2D8]">
                {selectedTrackLoading ? (
                  <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                    Loading {selectedChannelData?.title} automation track...
                  </div>
                ) : followUpSteps.length === 0 ? (
                  <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                    No automation jobs found for this lead.
                  </div>
                ) : (
                  followUpSteps.map((followUp, index) => (
                    <div
                      key={followUp.id}
                      className="flex items-start gap-4 py-4 last:border-0"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0C1B3A]/5 text-xs font-bold text-[#0C1B3A]">
                        {index + 1}
                      </div>

                      <div className="flex-1">
                        <div className="flex flex-col gap-1">
                          <h4 className="font-semibold text-[#0C1B3A]">
                            {followUp.title}
                          </h4>

                          {selectedChannel === "email" && (
                            <>
                              <p className="text-sm font-semibold text-slate-700">
                                {followUp.subject || "-"}
                              </p>

                              <p className="whitespace-pre-line text-sm leading-6 text-slate-500">
                                {followUp.content || "-"}
                              </p>

                              <div className="mt-2 grid gap-2 text-xs text-slate-500 md:grid-cols-3">
                                <div>
                                  <span className="font-bold text-slate-700">
                                    To:
                                  </span>{" "}
                                  {followUp.to || "-"}
                                </div>

                                <div>
                                  <span className="font-bold text-slate-700">
                                    Scheduled:
                                  </span>{" "}
                                  {formatIndianDateTime(followUp.scheduledAt)}
                                </div>

                                <div>
                                  <span className="font-bold text-slate-700">
                                    Sent:
                                  </span>{" "}
                                  {formatIndianDateTime(followUp.sentAt)}
                                </div>
                              </div>

                              {followUp.errorMessage && (
                                <div className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                                  Error: {followUp.errorMessage}
                                </div>
                              )}
                            </>
                          )}

                          {selectedChannel === "whatsapp" && (
                            <>
                              <div className="mt-2 flex flex-wrap gap-2">
                                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                                  {followUp.templateName || "No template"}
                                </span>

                                <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700">
                                  {followUp.templateLanguage || "en_US"}
                                </span>

                                {followUp.templateCategory && (
                                  <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">
                                    {followUp.templateCategory}
                                  </span>
                                )}
                              </div>

                              {followUp.content && (
                                <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-500">
                                  {followUp.content}
                                </p>
                              )}

                              <div className="mt-3 grid gap-3 text-xs text-slate-500 md:grid-cols-2 xl:grid-cols-4">
                                <div>
                                  <span className="font-bold text-slate-700">
                                    Recipient:
                                  </span>{" "}
                                  {followUp.to || "-"}
                                </div>

                                <div>
                                  <span className="font-bold text-slate-700">
                                    Scheduled:
                                  </span>{" "}
                                  {formatIndianDateTime(followUp.scheduledAt)}
                                </div>

                                <div>
                                  <span className="font-bold text-slate-700">
                                    Attempts:
                                  </span>{" "}
                                  {followUp.attempts}
                                </div>

                                <div>
                                  <span className="font-bold text-slate-700">
                                    Current Status:
                                  </span>{" "}
                                  {
                                    getAutomationStatusMeta(
                                      followUp.status,
                                      "whatsapp",
                                    ).label
                                  }
                                </div>

                                {followUp.acceptedAt && (
                                  <div>
                                    <span className="font-bold text-slate-700">
                                      Accepted by Meta:
                                    </span>{" "}
                                    {formatIndianDateTime(followUp.acceptedAt)}
                                  </div>
                                )}

                                {followUp.sentAt && (
                                  <div>
                                    <span className="font-bold text-slate-700">
                                      Sent to WhatsApp:
                                    </span>{" "}
                                    {formatIndianDateTime(followUp.sentAt)}
                                  </div>
                                )}

                                {followUp.deliveredAt && (
                                  <div>
                                    <span className="font-bold text-slate-700">
                                      Delivered:
                                    </span>{" "}
                                    {formatIndianDateTime(followUp.deliveredAt)}
                                  </div>
                                )}

                                {followUp.readAt && (
                                  <div>
                                    <span className="font-bold text-slate-700">
                                      Read:
                                    </span>{" "}
                                    {formatIndianDateTime(followUp.readAt)}
                                  </div>
                                )}

                                {followUp.failedAt && (
                                  <div>
                                    <span className="font-bold text-red-700">
                                      Failed:
                                    </span>{" "}
                                    {formatIndianDateTime(followUp.failedAt)}
                                  </div>
                                )}
                              </div>

                              {followUp.messageId && (
                                <p className="mt-3 break-all rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500">
                                  <span className="font-bold text-slate-700">
                                    Meta Message ID:
                                  </span>{" "}
                                  {followUp.messageId}
                                </p>
                              )}

                              {followUp.errorMessage && (
                                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                                  <p className="font-bold">
                                    WhatsApp Delivery Failed
                                  </p>

                                  <p className="mt-1">
                                    {followUp.errorMessage}
                                  </p>

                                  {followUp.metaErrorCode && (
                                    <p className="mt-2 font-semibold">
                                      Meta error code: {followUp.metaErrorCode}
                                    </p>
                                  )}

                                  {followUp.metaErrorDetails && (
                                    <p className="mt-1">
                                      {followUp.metaErrorDetails}
                                    </p>
                                  )}
                                </div>
                              )}
                            </>
                          )}
                        </div>

                        <div className="mt-2 flex items-center gap-4">
                          <StatusBadge
                            status={followUp.status}
                            channel={selectedChannel}
                          />{" "}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <WorkflowVisualization
              channelKey={selectedChannel}
              followUps={followUpSteps}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadDetails;
