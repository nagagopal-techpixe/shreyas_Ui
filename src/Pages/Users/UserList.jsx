import React, { useEffect, useMemo, useState } from "react";

import { useNavigate } from "react-router-dom";

import usePagePermission from "../../hooks/usePagePermission";

import { getRoleUsers } from "../../api/roleUserApi";
import { getRoleMasters } from "../../api/roleMasterApi";
import { getPlots } from "../../api/plotApi";
import { getDashboardSummary } from "../../api/dashboardApi";
import { getSiteVisitAvailability } from "../../api/siteVisitApi";

import { createFollowUp, getLeadFollowUps } from "../../api/followUpApi";

import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  verifyUser,
  scheduleUserVisit,
  cancelUser,
} from "../../api/userApi";

import {
  getAutomationStatusMeta,
  normalizeAutomationStatus,
} from "../../utils/automationStatus";

import { listenAutoRefresh } from "../../utils/autoRefresh";

import TablePagination from "../../components/TablePagination";

import {
  Users,
  Search,
  MapPinned,
  Star,
  Eye,
  SquarePen,
  Trash2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  X,
  PhoneCall,
} from "lucide-react";

const INDIA_TIME_ZONE = "Asia/Kolkata";

const getTodayInIndia = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: INDIA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const toDateInputValue = (value = "") => {
  if (!value) return "";

  const text = String(value).trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return text;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: INDIA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const formatIndianDate = (dateValue = "") => {
  if (!dateValue) return "Pending";

  const value = String(dateValue).trim();

  if (/^\d{1,2}\s[A-Za-z]{3,}\s\d{4}$/.test(value)) {
    return value;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T00:00:00+05:30`);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-IN", {
      timeZone: INDIA_TIME_ZONE,
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    timeZone: INDIA_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatIndianDateTime = (dateValue = "") => {
  if (!dateValue) return "-";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return date.toLocaleString("en-IN", {
    timeZone: INDIA_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatIndianOnlyTime = (dateValue = "") => {
  if (!dateValue) return "-";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return `${date.toLocaleTimeString("en-IN", {
    timeZone: INDIA_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })} IST`;
};

const formatIndianTime = (timeValue = "") => {
  if (!timeValue) return "Pending";

  const [hourValue, minuteValue] = String(timeValue).split(":");
  let hour = Number(hourValue);
  const minute = minuteValue || "00";

  if (Number.isNaN(hour)) return timeValue;

  const period = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;

  return `${String(hour).padStart(2, "0")}:${minute} ${period} IST`;
};

const formatIndianSchedule = (dateValue = "", timeValue = "") => {
  if (!dateValue && !timeValue) return "Pending";

  return `${formatIndianDate(dateValue)}, ${formatIndianTime(timeValue)}`;
};

const getIndiaDateTimeParts = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: INDIA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  return Object.fromEntries(parts.map((part) => [part.type, part.value]));
};

const getCurrentIndiaMinutes = () => {
  const parts = getIndiaDateTimeParts();

  return Number(parts.hour) * 60 + Number(parts.minute);
};

const getCurrentIndiaTimeValue = () => {
  const parts = getIndiaDateTimeParts();

  return `${String(parts.hour).padStart(2, "0")}:${String(
    parts.minute,
  ).padStart(2, "0")}`;
};

const isTodayInIndia = (dateValue = "") => {
  return dateValue === getTodayInIndia();
};

const getTimeMinutes = (timeValue = "") => {
  const [hourValue, minuteValue] = String(timeValue).split(":");

  const hour = Number(hourValue);
  const minute = Number(minuteValue || "0");

  if (Number.isNaN(hour) || Number.isNaN(minute)) return 0;

  return hour * 60 + minute;
};

const isPastTimeForToday = (dateValue = "", timeValue = "") => {
  if (!isTodayInIndia(dateValue)) return false;

  return getTimeMinutes(timeValue) <= getCurrentIndiaMinutes();
};

const emptyForm = {
  name: "",
  phone: "",
  plotNo: "",
  plotSize: "",
  registration: "",
};

const emptyScheduleForm = {
  date: "",
  time: "",
  executive: "",
};

const emptyFollowUpForm = {
  callStatus: "Not Answered",
  followUpNote: "",
  nextFollowUpDate: "",
  nextFollowUpTime: "",
};

const statusClasses = {
  "Pending Verification": "bg-amber-100 text-amber-700",
  Verified: "bg-sky-100 text-sky-700",
  Scheduled: "bg-emerald-100 text-emerald-700",
  Cancelled: "bg-red-100 text-red-700",
};

const getNotificationStatus = (item = {}, channel = "email") => {
  const directKey = channel === "whatsapp" ? "whatsappStatus" : "emailStatus";

  const rawStatus =
    item.notifications?.[channel]?.status ?? item[directKey] ?? "";

  if (!String(rawStatus).trim()) {
    return "";
  }

  return normalizeAutomationStatus(rawStatus);
};

const shouldShowNotificationChannel = (status = "") => {
  const rawStatus = String(status || "").trim();

  if (!rawStatus) {
    return false;
  }

  const normalizedStatus = normalizeAutomationStatus(rawStatus);

  return normalizedStatus !== "SKIPPED";
};

const hasVisibleNotificationChannel = (user = {}) => {
  return (
    shouldShowNotificationChannel(user.emailStatus) ||
    shouldShowNotificationChannel(user.whatsappStatus)
  );
};

const NotificationBadge = ({ label, status, channel }) => {
  const statusMeta = getAutomationStatusMeta(status, channel);

  return (
    <div className="flex items-center gap-2">
      <span className="w-20 shrink-0 text-xs font-semibold text-slate-500">
        {label}
      </span>

      <span
        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusMeta.className}`}
        title={statusMeta.label}
      >
        {statusMeta.label}
      </span>
    </div>
  );
};

const normalizeText = (value = "") =>
  String(value || "")
    .trim()
    .toLowerCase();

const getCurrentLoggedInEmployee = () => {
  const adminName = localStorage.getItem("adminName") || "";
  const adminRole = localStorage.getItem("adminRole") || "";

  const employeeId =
    localStorage.getItem("employeeId") ||
    localStorage.getItem("adminEmployeeId") ||
    localStorage.getItem("roleUserEmployeeId") ||
    "";

  const roleUserId =
    localStorage.getItem("roleUserId") ||
    localStorage.getItem("adminId") ||
    localStorage.getItem("userId") ||
    "";

  const email =
    localStorage.getItem("adminEmail") || localStorage.getItem("email") || "";

  const username =
    localStorage.getItem("username") ||
    localStorage.getItem("adminUsername") ||
    "";

  return {
    roleUserId,
    employeeId,
    employeeName: adminName || username || "Admin",
    email,
    username,
    role: adminRole || "Admin",
  };
};

const normalizeUser = (item, index) => ({
  id: item._id || item.id || index + 1,
  name: item.name || "",
  phone: item.phone || "",

  plotId: item.plotId?._id || item.plotId || "",
  plotNo: item.plotNo || item.plotId?.plotNo || "",
  plotSize:
    item.plotSize ||
    (item.plotId
      ? `${item.plotId.plotNo} - ${item.plotId.size} Sq.Yds - ${item.plotId.facing}`
      : ""),

  registration: item.registration || item.registrationDate || "",
  createdAt: item.createdAt || "",
  updatedAt: item.updatedAt || "",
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
  latestSiteVisit: item.latestSiteVisit || null,

  notifications: item.notifications || {},
  emailStatus: getNotificationStatus(item, "email"),
  whatsappStatus: getNotificationStatus(item, "whatsapp"),
  notificationUpdatedAt: item.notificationUpdatedAt || "",
});

const UserList = () => {
  const navigate = useNavigate();
  const { canView, canAdd, canEdit, canDelete } = usePagePermission(
    "Registered User List",
  );

  const [executiveUsers, setExecutiveUsers] = useState([]);
  const [roleMasters, setRoleMasters] = useState([]);
  const [plots, setPlots] = useState([]);

  const [userData, setUserData] = useState([]);
  const [totalRegisteredUsers, setTotalRegisteredUsers] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [plotSizeFilter, setPlotSizeFilter] = useState("All Plot Sizes");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalItems: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [summary, setSummary] = useState({
    totalUsers: 0,
    popularPlotSize: "N/A",
    recentRegistrations: 0,
    premiumPlotInterest: 0,
  });

  const [loading, setLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [scheduleUser, setScheduleUser] = useState(null);
  const [scheduleForm, setScheduleForm] = useState(emptyScheduleForm);

  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);
  const [followUpUser, setFollowUpUser] = useState(null);
  const [followUpForm, setFollowUpForm] = useState(emptyFollowUpForm);
  const [savingFollowUp, setSavingFollowUp] = useState(false);

  const [viewFollowUps, setViewFollowUps] = useState([]);
  const [viewFollowUpsLoading, setViewFollowUpsLoading] = useState(false);

  const [availabilitySlots, setAvailabilitySlots] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelItem, setCancelItem] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [successItem, setSuccessItem] = useState(null);

  const [successSchedule, setSuccessSchedule] = useState({
    date: "",
    time: "",
  });

  const [messageModal, setMessageModal] = useState({
    open: false,
    type: "error",
    title: "",
    message: "",
  });

  const showMessage = ({ type = "error", title, message }) => {
    setMessageModal({
      open: true,
      type,
      title,
      message,
    });
  };

  const closeMessage = () => {
    setMessageModal({
      open: false,
      type: "error",
      title: "",
      message: "",
    });
  };

  const getErrorMessage = (error, fallback = "Something went wrong.") => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      fallback
    );
  };

  const normalizeArray = (result) => {
    if (Array.isArray(result)) return result;
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.data?.data)) return result.data.data;
    if (Array.isArray(result?.users)) return result.users;
    if (Array.isArray(result?.plots)) return result.plots;
    if (Array.isArray(result?.roleUsers)) return result.roleUsers;
    if (Array.isArray(result?.roles)) return result.roles;
    return [];
  };

  const getDashboardPayload = (result) => {
    return result?.data || result || {};
  };

  const getTotalUsersFromDashboard = (result) => {
    const payload = getDashboardPayload(result);
    const stats = payload?.dashboardStats || {};
    const summaryData = payload?.summary || {};

    return (
      stats.totalRegisteredUsers ||
      summaryData.users?.total ||
      stats.websiteLeads ||
      summaryData.leads?.website ||
      0
    );
  };

  const cleanPlotNumber = (value = "") => {
    if (!value) return "";

    let plotNo = String(value).trim();

    if (plotNo.includes("Plot #")) {
      plotNo = plotNo.replace("Plot #", "");
    }

    if (plotNo.includes(" - ")) {
      plotNo = plotNo.split(" - ")[0];
    }

    return plotNo.trim();
  };

  const getPermissionForPage = (role, pageName) => {
    if (!role) return null;

    return role.permissions?.find(
      (permission) =>
        normalizeText(permission.page) === normalizeText(pageName),
    );
  };

  const hasPagePermission = (role, pageName, actionName = "add") => {
    const permission = getPermissionForPage(role, pageName);

    if (!permission) return false;

    return Boolean(permission[actionName]);
  };

  const visitExecutiveUsers = useMemo(() => {
    if (!executiveUsers.length) {
      return [];
    }

    if (!roleMasters.length) {
      return executiveUsers;
    }

    const permittedExecutives = executiveUsers.filter((user) => {
      const userRole = roleMasters.find(
        (role) => normalizeText(role.role) === normalizeText(user.role),
      );

      if (!userRole) {
        return false;
      }

      const siteVisitPermission =
        getPermissionForPage(userRole, "Site Visits") ||
        getPermissionForPage(userRole, "Site Visit");

      return Boolean(
        siteVisitPermission?.view ||
        siteVisitPermission?.add ||
        siteVisitPermission?.edit,
      );
    });

    return permittedExecutives.length > 0
      ? permittedExecutives
      : executiveUsers;
  }, [executiveUsers, roleMasters]);

  const visibleAvailabilitySlots = useMemo(() => {
    return availabilitySlots.filter(
      (slot) => !isPastTimeForToday(scheduleForm.date, slot.time),
    );
  }, [availabilitySlots, scheduleForm.date]);

  const fetchDashboardTotalUsers = async () => {
    try {
      const result = await getDashboardSummary();
      const totalUsers = getTotalUsersFromDashboard(result);

      setTotalRegisteredUsers(totalUsers);
    } catch (error) {
      console.error("Dashboard total users fetch failed:", error);
      setTotalRegisteredUsers(0);
    }
  };

  const fetchUsers = async ({ silent = false } = {}) => {
    try {
      if (!silent) {
        setLoading(true);
      }

      const result = await getUsers({
        page,
        limit,
        search: searchTerm,
        plotSize: plotSizeFilter,
      });

      const data = Array.isArray(result?.data?.users)
        ? result.data.users
        : Array.isArray(result?.users)
          ? result.users
          : normalizeArray(result);

      const normalizedUsers = data.map(normalizeUser);

      setUserData(normalizedUsers);

      if (result?.data?.pagination) {
        setPagination(result.data.pagination);
      }

      if (result?.data?.summary) {
        setSummary(result.data.summary);
        setTotalRegisteredUsers(result.data.summary.totalUsers || 0);
      }
    } catch (error) {
      console.error("Fetch users error:", error);

      if (!silent) {
        showMessage({
          type: "error",
          title: "Users Load Failed",
          message: getErrorMessage(error, "Failed to load users."),
        });
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  const fetchRoleMasters = async () => {
    try {
      const result = await getRoleMasters({
        page: 1,
        limit: 500,
        search: "",
      });

      const data = Array.isArray(result?.data?.roles)
        ? result.data.roles
        : Array.isArray(result?.roles)
          ? result.roles
          : Array.isArray(result?.data)
            ? result.data
            : Array.isArray(result?.data?.data)
              ? result.data.data
              : [];

      console.log("Role masters response:", result);
      console.log("Parsed role masters:", data);

      setRoleMasters(data);
    } catch (error) {
      console.error("Fetch role masters error:", error);
      setRoleMasters([]);
    }
  };

  const fetchExecutiveUsers = async () => {
    try {
      const result = await getRoleUsers({
        page: 1,
        limit: 500,
        search: "",
        access: "",
      });

      const data = Array.isArray(result?.data?.roleUsers)
        ? result.data.roleUsers
        : Array.isArray(result?.roleUsers)
          ? result.roleUsers
          : Array.isArray(result?.data)
            ? result.data
            : Array.isArray(result?.data?.data)
              ? result.data.data
              : [];

      const activeUsers = data.filter((user) => user.isActive !== false);

      console.log("Role users response:", result);
      console.log("Active role users:", activeUsers);

      setExecutiveUsers(activeUsers);
    } catch (error) {
      console.error("Fetch executives error:", error);
      setExecutiveUsers([]);
    }
  };

  const fetchPlots = async () => {
    try {
      const result = await getPlots();
      const data = normalizeArray(result);

      setPlots(data);
    } catch (error) {
      console.error("Fetch plots error:", error);
      setPlots([]);
    }
  };

  const fetchAllData = async () => {
    if (!canView) return;

    await Promise.allSettled([
      fetchUsers(),
      fetchRoleMasters(),
      fetchExecutiveUsers(),
      fetchPlots(),
      fetchDashboardTotalUsers(),
    ]);
  };

  useEffect(() => {
    if (!canView) {
      setUserData([]);
      setExecutiveUsers([]);
      setRoleMasters([]);
      setPlots([]);
      setTotalRegisteredUsers(0);
      setLoading(false);
      return;
    }

    fetchRoleMasters();
    fetchExecutiveUsers();
    fetchPlots();
    fetchDashboardTotalUsers();
  }, [canView]);

  useEffect(() => {
    if (!canView) return undefined;

    const intervalId = window.setInterval(() => {
      fetchUsers({
        silent: true,
      });
    }, 10000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [canView, page, limit, searchTerm, plotSizeFilter]);

  useEffect(() => {
    if (!canView) return;

    const timer = setTimeout(() => {
      fetchUsers();
    }, 400);

    return () => clearTimeout(timer);
  }, [canView, page, limit, searchTerm, plotSizeFilter]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, plotSizeFilter, limit]);

  useEffect(() => {
    if (!canView) return;

    const unsubscribe = listenAutoRefresh((event) => {
      if (
        event.resource === "all" ||
        event.resource === "site-visits" ||
        event.resource === "users" ||
        event.resource === "plots"
      ) {
        fetchUsers();
        fetchRoleMasters();
        fetchExecutiveUsers();
        fetchPlots();
      }
    });

    return () => {
      unsubscribe();
    };
  }, [canView]);

  const plotSizeOptions = [
    "All Plot Sizes",
    ...new Set(userData.map((user) => user.plotSize).filter(Boolean)),
  ];

  const popularPlotSize = useMemo(() => {
    if (!userData.length) return "N/A";

    const plotCounts = {};

    userData.forEach((user) => {
      const key = user.plotNo || user.plotSize;
      if (!key) return;

      plotCounts[key] = (plotCounts[key] || 0) + 1;
    });

    const sortedPlots = Object.entries(plotCounts).sort((a, b) => b[1] - a[1]);
    const topPlot = sortedPlots[0]?.[0];

    const selectedUser = userData.find(
      (user) => user.plotNo === topPlot || user.plotSize === topPlot,
    );

    if (!selectedUser) return topPlot || "N/A";

    return `${selectedUser.plotNo} - ${selectedUser.plotSize}`;
  }, [userData]);

  const premiumInterest = useMemo(() => {
    return userData.filter((user) => {
      const source = user.plotId?.size || user.plotSize || "";
      const sizeValue = parseFloat(String(source).replace(/[^\d.]/g, ""));

      return sizeValue >= 300;
    }).length;
  }, [userData]);

  const recentRegistrations = useMemo(() => {
    if (!userData.length) return 0;

    const currentDate = new Date();

    return userData.filter((user) => {
      const registrationValue = user.registration;

      if (!registrationValue) return false;

      const registrationDate = new Date(registrationValue);

      if (Number.isNaN(registrationDate.getTime())) return false;

      const difference = currentDate.getTime() - registrationDate.getTime();
      const days = difference / (1000 * 60 * 60 * 24);

      return days <= 30;
    }).length;
  }, [userData]);

  const telecallerPerformance = useMemo(() => {
    const performanceMap = {};

    userData.forEach((user) => {
      if (!user.scheduledBy && !user.scheduledByEmployeeId) return;

      const key =
        user.scheduledByEmployeeId || user.scheduledBy || `employee-${user.id}`;

      if (!performanceMap[key]) {
        performanceMap[key] = {
          employeeName: user.scheduledBy || "Employee",
          employeeId: user.scheduledByEmployeeId || "",
          role: user.scheduledByRole || "Employee",
          scheduledCount: 0,
        };
      }

      performanceMap[key].scheduledCount += 1;
    });

    return Object.values(performanceMap).sort(
      (a, b) => b.scheduledCount - a.scheduledCount,
    );
  }, [userData]);

  const displayTotalUsers = summary.totalUsers || totalRegisteredUsers || 0;

  const summaryCards = [
    {
      id: 1,
      title: "Total Users",
      value: displayTotalUsers,
      subtitle: `${userData.length} visible on this page`,
      icon: Users,
      iconWrap: "bg-[#0C1B3A]/10 text-[#0C1B3A]",
    },
    {
      id: 2,
      title: "Popular Plot Size",
      value: summary.popularPlotSize || popularPlotSize,
      subtitle: "Highest buyer interest",
      icon: MapPinned,
      iconWrap: "bg-emerald-100 text-emerald-700",
    },
    {
      id: 3,
      title: "Recent Registrations",
      value: summary.recentRegistrations || recentRegistrations,
      subtitle: "Recent visible lead activity",
      icon: Search,
      iconWrap: "bg-amber-100 text-amber-700",
    },
    {
      id: 4,
      title: "Premium Plot Interest",
      value: summary.premiumPlotInterest || premiumInterest,
      subtitle: "300+ Sq Yards visible",
      icon: Star,
      iconWrap: "bg-violet-100 text-violet-700",
    },
  ];

  const availablePlotOptions = useMemo(() => {
    return plots
      .filter((plot) => {
        const status = String(plot.status || "")
          .trim()
          .toLowerCase();
        return status !== "sold" && status !== "reserved";
      })
      .map((plot) => ({
        id: plot._id || plot.id,
        plotNo: plot.plotNo,
        plotSize: `${plot.plotNo} - ${plot.size} Sq.Yds - ${plot.facing}`,
        rawSize: plot.size,
        facing: plot.facing,
        status: plot.status,
      }));
  }, [plots]);

  const handlePlotChange = (e) => {
    const selectedPlotNo = e.target.value;

    const selectedPlot = availablePlotOptions.find(
      (plot) => plot.plotNo === selectedPlotNo,
    );

    setFormData((prev) => ({
      ...prev,
      plotId: selectedPlot?.id || "",
      plotNo: selectedPlot?.plotNo || "",
      plotSize: selectedPlot?.plotSize || "",
    }));
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setSelectedUser(null);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
    setViewFollowUps([]);
    setViewFollowUpsLoading(false);
  };

  const openAddModal = () => {
    if (!canAdd) {
      showMessage({
        type: "warning",
        title: "Permission Denied",
        message: "You don't have permission to add user.",
      });
      return;
    }

    resetForm();
    setModalMode("add");
    setIsModalOpen(true);
  };

  const setUserToForm = (user) => {
    setFormData({
      name: user.name || "",
      phone: String(user.phone || ""),
      plotId: user.plotId || "",
      plotNo: user.plotNo || "",
      plotSize: user.plotSize || "",
      registration: toDateInputValue(user.registration || user.createdAt || ""),
    });
  };

  const fetchUserFollowUpHistory = async (userId) => {
    if (!userId) {
      setViewFollowUps([]);
      return;
    }

    try {
      setViewFollowUpsLoading(true);

      const result = await getLeadFollowUps("User", userId);

      const data = Array.isArray(result?.data)
        ? result.data
        : Array.isArray(result)
          ? result
          : [];

      setViewFollowUps(data);
    } catch (error) {
      console.error("Fetch user follow-up history error:", error);
      setViewFollowUps([]);
    } finally {
      setViewFollowUpsLoading(false);
    }
  };

  const openViewPage = (user) => {
    if (!canView) return;

    navigate(`/dashboard/registered-users/${user.id}`, {
      state: { user },
    });
  };

  const openEditModal = (user) => {
    if (!canEdit) {
      showMessage({
        type: "warning",
        title: "Permission Denied",
        message: "You don't have permission to edit user.",
      });
      return;
    }

    setSelectedUser(user);
    setUserToForm(user);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleVerify = async (user) => {
    if (!canEdit) {
      showMessage({
        type: "warning",
        title: "Permission Denied",
        message: "You don't have permission to verify user.",
      });
      return;
    }

    try {
      await verifyUser(user.id);
      await fetchAllData();

      showMessage({
        type: "success",
        title: "User Verified",
        message: "User verified successfully.",
      });
    } catch (error) {
      console.error("Verify user error:", error);
      showMessage({
        type: "error",
        title: "Verify Failed",
        message: getErrorMessage(error, "Failed to verify user."),
      });
    }
  };

  const openFollowUpModal = (user) => {
    if (!canEdit) {
      showMessage({
        type: "warning",
        title: "Permission Denied",
        message: "You don't have permission to add follow-up.",
      });
      return;
    }

    setFollowUpUser(user);
    setFollowUpForm(emptyFollowUpForm);
    setIsFollowUpModalOpen(true);
  };

  const closeFollowUpModal = () => {
    if (savingFollowUp) return;

    setIsFollowUpModalOpen(false);
    setFollowUpUser(null);
    setFollowUpForm(emptyFollowUpForm);
  };

  const handleFollowUpChange = (e) => {
    const { name, value } = e.target;

    setFollowUpForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFollowUpSubmit = async (e) => {
    e.preventDefault();

    if (!followUpUser) return;

    if (!followUpForm.callStatus.trim()) {
      showMessage({
        type: "warning",
        title: "Call Status Required",
        message: "Please select call status.",
      });
      return;
    }

    if (
      (followUpForm.nextFollowUpDate && !followUpForm.nextFollowUpTime) ||
      (!followUpForm.nextFollowUpDate && followUpForm.nextFollowUpTime)
    ) {
      showMessage({
        type: "warning",
        title: "Reminder Date & Time Required",
        message: "Please select both reminder date and reminder time.",
      });
      return;
    }

    if (
      followUpForm.nextFollowUpDate &&
      followUpForm.nextFollowUpDate < getTodayInIndia()
    ) {
      showMessage({
        type: "warning",
        title: "Invalid Reminder Date",
        message: "Past reminder date is not allowed.",
      });
      return;
    }

    if (
      followUpForm.nextFollowUpDate &&
      followUpForm.nextFollowUpTime &&
      isPastTimeForToday(
        followUpForm.nextFollowUpDate,
        followUpForm.nextFollowUpTime,
      )
    ) {
      showMessage({
        type: "warning",
        title: "Invalid Reminder Time",
        message:
          "Selected reminder time is already passed in Indian time. Please select a future time.",
      });
      return;
    }

    try {
      setSavingFollowUp(true);

      await createFollowUp({
        leadType: "User",
        leadId: followUpUser.id,
        name: followUpUser.name,
        phone: followUpUser.phone,
        plotNo: followUpUser.plotNo,
        plotSize: followUpUser.plotSize,
        callStatus: followUpForm.callStatus,
        followUpNote: followUpForm.followUpNote,
        nextFollowUpDate: followUpForm.nextFollowUpDate,
        nextFollowUpTime: followUpForm.nextFollowUpTime,
      });

      closeFollowUpModal();

      showMessage({
        type: "success",
        title: "Follow-up Saved",
        message: "Customer follow-up saved successfully.",
      });
    } catch (error) {
      console.error("Create follow-up error:", error);

      showMessage({
        type: "error",
        title: "Follow-up Failed",
        message: getErrorMessage(error, "Failed to save follow-up."),
      });
    } finally {
      setSavingFollowUp(false);
    }
  };

  const openScheduleModal = (user) => {
    if (!canEdit) {
      showMessage({
        type: "warning",
        title: "Permission Denied",
        message: "You don't have permission to schedule site visit.",
      });
      return;
    }

    if (user.status === "Scheduled") {
      showMessage({
        type: "warning",
        title: "Already Scheduled",
        message: "A site visit is already scheduled for this user.",
      });
      return;
    }

    if (user.status === "Cancelled") {
      showMessage({
        type: "warning",
        title: "User Cancelled",
        message: "A cancelled user cannot be scheduled for a site visit.",
      });
      return;
    }

    const selectedPlotNo = cleanPlotNumber(user.plotNo);

    const selectedPlot = plots.find(
      (plot) => cleanPlotNumber(plot.plotNo) === selectedPlotNo,
    );

    const selectedPlotStatus = String(selectedPlot?.status || "")
      .trim()
      .toLowerCase();

    if (selectedPlotStatus === "sold") {
      showMessage({
        type: "error",
        title: "Plot Already Sold",
        message:
          "This plot is already sold. Please select another available plot before scheduling.",
      });
      return;
    }

    if (selectedPlotStatus === "reserved") {
      showMessage({
        type: "error",
        title: "Plot Already Reserved",
        message:
          "This plot is already reserved. Please select another available plot before scheduling.",
      });
      return;
    }

    setScheduleUser(user);
    setScheduleForm(emptyScheduleForm);
    setAvailabilitySlots([]);
    setIsScheduleModalOpen(true);
  };

  const closeScheduleModal = () => {
    setIsScheduleModalOpen(false);
    setScheduleUser(null);
    setScheduleForm(emptyScheduleForm);
    setAvailabilitySlots([]);
    setAvailabilityLoading(false);
  };

  const fetchVisitAvailability = async (date, executiveEmployeeId) => {
    if (!date || !executiveEmployeeId) {
      setAvailabilitySlots([]);
      return;
    }

    const selectedExecutive = visitExecutiveUsers.find(
      (user) => String(user.employeeId) === String(executiveEmployeeId),
    );

    if (!selectedExecutive) {
      console.error(
        "Selected executive not found:",
        executiveEmployeeId,
        visitExecutiveUsers,
      );

      setAvailabilitySlots([]);
      return;
    }

    try {
      setAvailabilityLoading(true);
      setAvailabilitySlots([]);

      const result = await getSiteVisitAvailability({
        date,
        employeeId: selectedExecutive.employeeId,
        roleUserId: selectedExecutive._id || selectedExecutive.id,
      });

      const slots = Array.isArray(result?.data?.slots)
        ? result.data.slots
        : Array.isArray(result?.data?.data?.slots)
          ? result.data.data.slots
          : Array.isArray(result?.slots)
            ? result.slots
            : [];

      console.log("Availability response:", result);
      console.log("Parsed slots:", slots);

      setAvailabilitySlots(slots);
    } catch (error) {
      console.error("Fetch availability error:", error);
      setAvailabilitySlots([]);

      showMessage({
        type: "error",
        title: "Availability Load Failed",
        message: getErrorMessage(
          error,
          "Failed to load site visit availability.",
        ),
      });
    } finally {
      setAvailabilityLoading(false);
    }
  };

  const handleScheduleChange = async (e) => {
    const { name, value } = e.target;

    const nextForm = {
      ...scheduleForm,
      [name]: value,
    };

    if (name === "date" || name === "executive") {
      nextForm.time = "";
      setAvailabilitySlots([]);
    }

    setScheduleForm(nextForm);

    if (
      nextForm.date &&
      nextForm.executive &&
      (name === "date" || name === "executive")
    ) {
      await fetchVisitAvailability(nextForm.date, nextForm.executive);
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();

    if (
      !scheduleForm.date.trim() ||
      !scheduleForm.time.trim() ||
      !scheduleForm.executive.trim()
    ) {
      showMessage({
        type: "warning",
        title: "Required Fields Missing",
        message:
          "Please select visit date, visit time and visit executive before scheduling.",
      });
      return;
    }

    if (isPastTimeForToday(scheduleForm.date, scheduleForm.time)) {
      showMessage({
        type: "warning",
        title: "Invalid Visit Time",
        message:
          "Selected time is already passed in Indian time. Please select a future time slot.",
      });
      return;
    }

    const selectedSlot = availabilitySlots.find(
      (slot) => slot.time === scheduleForm.time,
    );

    if (selectedSlot?.status === "Busy") {
      showMessage({
        type: "warning",
        title: "Time Slot Busy",
        message:
          "This site visit time slot is already busy. Please select another available time.",
      });
      return;
    }

    try {
      const selectedExecutive = visitExecutiveUsers.find(
        (item) => item.employeeId === scheduleForm.executive,
      );

      if (!selectedExecutive) {
        showMessage({
          type: "warning",
          title: "Invalid Executive",
          message:
            "Please select a valid visit executive from the dropdown list.",
        });
        return;
      }

      const scheduledByEmployee = getCurrentLoggedInEmployee();

      await scheduleUserVisit(scheduleUser.id, {
        date: scheduleForm.date.trim(),
        time: scheduleForm.time.trim(),

        executive: selectedExecutive.employeeName,
        executiveEmployeeId: selectedExecutive.employeeId,
        executiveRoleUserId: selectedExecutive._id || selectedExecutive.id,

        assignedEmployee: {
          roleUserId: selectedExecutive._id || selectedExecutive.id,
          employeeId: selectedExecutive.employeeId,
          employeeName: selectedExecutive.employeeName,
          email: selectedExecutive.email,
          username: selectedExecutive.username,
          role: selectedExecutive.role,
        },

        scheduledByEmployee,
      });

      const scheduledUser = scheduleUser;

      setSuccessSchedule({
        date: scheduleForm.date,
        time: scheduleForm.time,
      });

      closeScheduleModal();
      await fetchAllData();

      setSuccessItem(scheduledUser);
      setSuccessModalOpen(true);
    } catch (error) {
      console.error("Schedule visit error:", error);

      showMessage({
        type: "error",
        title: "Schedule Failed",
        message: getErrorMessage(
          error,
          "Failed to schedule site visit. Please try again.",
        ),
      });
    }
  };

  const openCancelModal = (user) => {
    if (!canEdit) {
      showMessage({
        type: "warning",
        title: "Permission Denied",
        message: "You don't have permission to cancel user.",
      });
      return;
    }

    setCancelItem(user);
    setCancelModalOpen(true);
  };

  const closeCancelModal = () => {
    if (cancelling) return;

    setCancelItem(null);
    setCancelModalOpen(false);
  };

  const confirmCancelUser = async () => {
    if (!cancelItem) return;

    try {
      setCancelling(true);
      await cancelUser(cancelItem.id);
      closeCancelModal();
      await fetchAllData();
    } catch (error) {
      console.error("Cancel user error:", error);
      showMessage({
        type: "error",
        title: "Cancel Failed",
        message: getErrorMessage(error, "Failed to cancel user."),
      });
    } finally {
      setCancelling(false);
    }
  };

  const openDeleteModal = (user) => {
    if (!canDelete) {
      showMessage({
        type: "warning",
        title: "Permission Denied",
        message: "You don't have permission to delete user.",
      });
      return;
    }

    setDeleteItem(user);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;

    setDeleteItem(null);
    setDeleteModalOpen(false);
  };

  const confirmDeleteUser = async () => {
    if (!deleteItem) return;

    try {
      setDeleting(true);
      await deleteUser(deleteItem.id);
      closeDeleteModal();
      await fetchAllData();
    } catch (error) {
      console.error("Delete user error:", error);
      showMessage({
        type: "error",
        title: "Delete Failed",
        message: getErrorMessage(error, "Failed to delete user."),
      });
    } finally {
      setDeleting(false);
    }
  };

  const closeSuccessModal = () => {
    setSuccessModalOpen(false);
    setSuccessItem(null);
    setSuccessSchedule({
      date: "",
      time: "",
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (modalMode === "add" && !canAdd) {
      showMessage({
        type: "warning",
        title: "Permission Denied",
        message: "You don't have permission to add user.",
      });
      return;
    }

    if (modalMode === "edit" && !canEdit) {
      showMessage({
        type: "warning",
        title: "Permission Denied",
        message: "You don't have permission to edit user.",
      });
      return;
    }

    if (
      !formData.name.trim() ||
      !formData.phone.trim() ||
      // !formData.plotSize.trim() ||
      !formData.registration.trim()
    ) {
      showMessage({
        type: "warning",
        title: "Required Fields Missing",
        message: "Please fill name, phone number and registration date.",
      });
      return;
    }

    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(formData.phone.trim())) {
      showMessage({
        type: "warning",
        title: "Invalid Phone Number",
        message:
          "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9.",
      });
      return;
    }

    const payload = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      plotId: formData.plotId || null,
      plotNo: formData.plotNo.trim(),
      plotSize: formData.plotSize.trim(),
      registration: formData.registration.trim(),
    };

    try {
      if (modalMode === "add") {
        await createUser(payload);
      }

      if (modalMode === "edit" && selectedUser) {
        await updateUser(selectedUser.id, payload);
      }

      closeModal();
      await fetchAllData();
    } catch (error) {
      console.error("Save user error:", error);
      showMessage({
        type: "error",
        title: "Save Failed",
        message: getErrorMessage(error, "Failed to save user."),
      });
    }
  };

  if (!canView) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-slate-600 shadow-sm">
        You don't have permission to view Registered User List.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="w-full flex-1">
          <div className="flex min-h-[120px] w-full flex-col justify-center rounded-[2rem] bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#0C1B3A] p-8 text-white shadow-xl">
            <h2 className="mt-3 text-4xl font-bold tracking-tight">
              Manage all registered prospects and interested plot buyers across
              the project sales pipeline.
            </h2>
          </div>
        </div>

        {canAdd && (
          <button
            onClick={openAddModal}
            className="rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-[#10264F]"
          >
            + Add User
          </button>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <div
            key={card.id}
            className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  {card.title}
                </p>
                <h3 className="mt-3 text-2xl font-bold text-[#0C1B3A]">
                  {card.value}
                </h3>
                <p className="mt-2 text-sm text-slate-500">{card.subtitle}</p>
              </div>

              <div
                className={`grid h-12 w-12 place-items-center rounded-2xl ${card.iconWrap}`}
              >
                <card.icon size={22} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* {telecallerPerformance.length > 0 && (
        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold text-[#0C1B3A]">
            Telecaller Performance
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Visit schedules created by each telecaller / employee.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {telecallerPerformance.map((item) => (
              <div
                key={item.employeeId || item.employeeName}
                className="rounded-2xl bg-[#F8F5EF] p-4"
              >
                <p className="text-sm font-bold text-[#0C1B3A]">
                  {item.employeeName}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {item.role}
                  {item.employeeId ? ` · ${item.employeeId}` : ""}
                </p>
                <p className="mt-3 text-2xl font-bold text-[#C89B3C]">
                  {item.scheduledCount}
                </p>
                <p className="text-xs text-slate-500">Scheduled visits</p>
              </div>
            ))}
          </div>
        </div>
      )} */}

      <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-col gap-4">
          <div className="flex w-full flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex w-full flex-col gap-3 md:flex-row">
              <div className="flex w-full items-center gap-3 rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3 md:max-w-md">
                <Search size={18} className="text-slate-400" />

                <input
                  type="text"
                  placeholder="Search user, phone, plot, executive, scheduled by..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3">
                <select
                  value={plotSizeFilter}
                  onChange={(e) => setPlotSizeFilter(e.target.value)}
                  className="bg-transparent text-sm text-slate-700 outline-none"
                >
                  {plotSizeOptions.map((plotSize) => (
                    <option key={plotSize} value={plotSize}>
                      {plotSize}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <TablePagination
            loading={loading}
            page={pagination.page}
            limit={limit}
            totalItems={pagination.totalItems}
            totalPages={pagination.totalPages}
            currentCount={userData.length}
            itemLabel="users"
            hasPrevPage={pagination.hasPrevPage}
            hasNextPage={pagination.hasNextPage}
            onPageChange={setPage}
            onLimitChange={(value) => {
              setLimit(value);
              setPage(1);
            }}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[1320px] w-full text-left">
            {" "}
            <thead>
              <tr className="bg-[#F8F5EF] text-sm text-slate-500">
                <th className="rounded-l-2xl px-4 py-4 font-semibold">ID</th>
                <th className="px-4 py-4 font-semibold">Full Name</th>
                <th className="px-4 py-4 font-semibold">Phone Number</th>
                <th className="px-4 py-4 font-semibold">Selected Plot</th>
                <th className="px-4 py-4 font-semibold">
                  Registration Date & Time
                </th>{" "}
                <th className="px-4 py-4 font-semibold">Visit Executive</th>
                <th className="px-4 py-4 font-semibold">Scheduled By</th>
                <th className="px-4 py-4 font-semibold">Notifications</th>
                <th className="rounded-r-2xl px-4 py-4 font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="9"
                    className="px-5 py-8 text-center text-sm text-slate-500"
                  >
                    Loading users...
                  </td>
                </tr>
              ) : userData.length > 0 ? (
                userData.map((user, index) => (
                  <tr key={user.id} className="transition hover:bg-[#FBF8F2]">
                    <td className="px-4 py-4 text-sm font-medium text-slate-700">
                      #{(pagination.page - 1) * pagination.limit + index + 1}
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                      {user.name}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {user.phone}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      <div className="font-semibold text-slate-800">
                        {user.plotNo || "General Enquiry"}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      <div className="font-semibold text-slate-800">
                        {user.registration
                          ? formatIndianDate(user.registration)
                          : "-"}
                      </div>

                      <div className="mt-1 text-xs font-semibold text-[#C89B3C]">
                        {user.createdAt
                          ? formatIndianOnlyTime(user.createdAt)
                          : "-"}
                      </div>

                      {user.createdAt && (
                        <div className="mt-1 text-[11px] text-slate-400">
                          Created: {formatIndianDateTime(user.createdAt)}
                        </div>
                      )}
                    </td>

                    {/* Visit Executive column */}
                    <td className="px-4 py-4 text-sm text-slate-700">
                      <div className="font-semibold">
                        {user.visitExecutive || "-"}
                      </div>

                      {(user.visitExecutiveEmployeeId ||
                        user.visitExecutiveRole) && (
                        <div className="mt-1 text-xs text-slate-500">
                          {user.visitExecutiveRole || "Employee"}

                          {user.visitExecutiveEmployeeId
                            ? ` · ${user.visitExecutiveEmployeeId}`
                            : ""}
                        </div>
                      )}

                      {(user.visitDate || user.visitTime) && (
                        <div className="mt-1 text-xs text-slate-500">
                          {formatIndianSchedule(user.visitDate, user.visitTime)}
                        </div>
                      )}
                    </td>

                    {/* Scheduled By column */}
                    <td className="px-4 py-4 text-sm text-slate-700">
                      <div className="font-semibold">
                        {user.scheduledBy || "-"}
                      </div>

                      {(user.scheduledByEmployeeId || user.scheduledByRole) && (
                        <div className="mt-1 text-xs text-slate-500">
                          {user.scheduledByRole || "Employee"}

                          {user.scheduledByEmployeeId
                            ? ` · ${user.scheduledByEmployeeId}`
                            : ""}
                        </div>
                      )}
                    </td>

                    {/* Notifications */}
                    <td className="px-4 py-4 align-top">
                      {hasVisibleNotificationChannel(user) ? (
                        <>
                          <div className="space-y-2">
                            {shouldShowNotificationChannel(
                              user.emailStatus,
                            ) && (
                              <NotificationBadge
                                label="Email"
                                status={user.emailStatus}
                                channel="email"
                              />
                            )}

                            {shouldShowNotificationChannel(
                              user.whatsappStatus,
                            ) && (
                              <NotificationBadge
                                label="WhatsApp"
                                status={user.whatsappStatus}
                                channel="whatsapp"
                              />
                            )}
                          </div>

                          {user.notificationUpdatedAt && (
                            <p className="mt-2 text-[10px] leading-4 text-slate-400">
                              Updated:{" "}
                              {formatIndianDateTime(user.notificationUpdatedAt)}
                            </p>
                          )}
                        </>
                      ) : (
                        <span className="text-sm text-slate-400">-</span>
                      )}
                    </td>

                    {/* Actions column */}
                    <td className="px-4 py-4 align-top">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openViewPage(user)}
                          className="inline-flex items-center gap-2 rounded-xl bg-sky-100 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-200"
                        >
                          <Eye size={14} />
                          View
                        </button>

                        {canEdit &&
                          ["Pending Verification", "Verified"].includes(
                            user.status,
                          ) && (
                            <button
                              type="button"
                              onClick={() => openScheduleModal(user)}
                              disabled={
                                user.status === "Scheduled" ||
                                user.status === "Cancelled"
                              }
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                                user.status === "Scheduled" ||
                                user.status === "Cancelled"
                                  ? "cursor-not-allowed bg-slate-100 text-slate-400"
                                  : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                              }`}
                              title="Final agent call and schedule site visit"
                            >
                              <PhoneCall size={14} />

                              {user.status === "Scheduled"
                                ? "Visit Scheduled"
                                : "Final Call & Schedule"}
                            </button>
                          )}

                        {canEdit && user.status !== "Cancelled" && (
                          <button
                            type="button"
                            onClick={() => openCancelModal(user)}
                            className="inline-flex items-center gap-2 rounded-xl bg-red-100 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-200"
                          >
                            <XCircle size={14} />
                            Cancel
                          </button>
                        )}

                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => openEditModal(user)}
                            className="inline-flex items-center gap-2 rounded-xl bg-violet-100 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-200"
                          >
                            <SquarePen size={14} />
                            Edit
                          </button>
                        )}

                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => openDeleteModal(user)}
                            className="inline-flex items-center gap-2 rounded-xl bg-red-100 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-200"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="9"
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    No users found for the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-950/55 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-[2rem] border border-white/20 bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-[#0C1B3A] to-[#142D5C] px-6 py-5 text-white">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8C76A]">
                  Registered User
                </p>

                <h3 className="mt-1 text-2xl font-bold">
                  {modalMode === "add" ? "Add New User" : "Edit User Details"}
                </h3>

                <p className="mt-1 text-sm text-slate-300">
                  {modalMode === "add"
                    ? "Enter the customer registration details."
                    : "Update the customer information below."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
                aria-label="Close popup"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="max-h-[65vh] overflow-y-auto px-6 py-6">
                {modalMode === "edit" && selectedUser && (
                  <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Editing Customer
                      </p>

                      <p className="mt-1 text-base font-bold text-[#0C1B3A]">
                        {selectedUser.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Customer ID: {selectedUser.id}
                      </p>
                    </div>

                    <span
                      className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${
                        statusClasses[selectedUser.status] ||
                        "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {selectedUser.status}
                    </span>
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Full Name <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter full name"
                      className="w-full rounded-2xl border border-slate-200 px-4 py-3.5 text-sm outline-none transition focus:border-[#C89B3C] focus:ring-4 focus:ring-[#C89B3C]/10"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Phone Number <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={(e) => {
                        const value = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10);

                        setFormData((prev) => ({
                          ...prev,
                          phone: value,
                        }));
                      }}
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="Enter 10-digit number"
                      className="w-full rounded-2xl border border-slate-200 px-4 py-3.5 text-sm outline-none transition focus:border-[#C89B3C] focus:ring-4 focus:ring-[#C89B3C]/10"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Registration Date <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="date"
                      name="registration"
                      value={formData.registration}
                      onChange={handleChange}
                      max={getTodayInIndia()}
                      disabled={modalMode === "edit"}
                      className={`w-full rounded-2xl border px-4 py-3.5 text-sm outline-none transition ${
                        modalMode === "edit"
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500"
                          : "border-slate-200 bg-white focus:border-[#C89B3C] focus:ring-4 focus:ring-[#C89B3C]/10"
                      }`}
                    />

                    {modalMode === "edit" && (
                      <p className="mt-2 text-xs text-slate-500">
                        Registration date cannot be changed after user creation.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Selected Plot
                    </label>

                    <select
                      name="plotNo"
                      value={formData.plotNo}
                      onChange={handlePlotChange}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-700 outline-none transition focus:border-[#C89B3C] focus:ring-4 focus:ring-[#C89B3C]/10"
                    >
                      <option value="">
                        General Enquiry / No Plot Selected
                      </option>

                      {availablePlotOptions.map((plot) => (
                        <option key={plot.id} value={plot.plotNo}>
                          Plot {plot.plotNo} - {plot.rawSize} Sq.Yds -{" "}
                          {plot.facing}
                        </option>
                      ))}
                    </select>

                    {formData.plotSize && (
                      <p className="mt-2 text-xs text-slate-500">
                        {formData.plotSize}
                      </p>
                    )}
                  </div>

                  {/* <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Plot Details
              </label>

              <div className="min-h-[50px] rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-600">
                {formData.plotSize || "No plot details available"}
              </div>
            </div> */}
                </div>

                {modalMode === "edit" && (
                  <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
                    <p className="text-xs leading-5 text-amber-800">
                      You can update the customer name, phone number and
                      selected plot. Registration date cannot be changed.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0C1B3A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#142D5C]"
                >
                  <SquarePen size={17} />
                  {modalMode === "add" ? "Add User" : "Update User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isFollowUpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-slate-900">
                Add Follow-up
              </h3>

              <button
                onClick={closeFollowUpModal}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-5 rounded-2xl bg-[#F8F5EF] p-4 text-sm text-slate-700">
              <p>
                <strong>Name:</strong> {followUpUser?.name}
              </p>
              <p>
                <strong>Phone:</strong> {followUpUser?.phone}
              </p>
              <p>
                <strong>Plot:</strong>{" "}
                {followUpUser?.plotSize || followUpUser?.plotNo || "-"}
              </p>
            </div>

            <form onSubmit={handleFollowUpSubmit} className="grid gap-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Call Status
                </label>
                <select
                  name="callStatus"
                  value={followUpForm.callStatus}
                  onChange={handleFollowUpChange}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                >
                  <option value="Answered">Answered</option>
                  <option value="Not Answered">Not Answered</option>
                  <option value="Busy">Busy</option>
                  <option value="Switched Off">Switched Off</option>
                  <option value="Call Back Later">Call Back Later</option>
                  <option value="Interested">Interested</option>
                  <option value="Not Interested">Not Interested</option>
                </select>

                <p className="mt-2 text-xs text-slate-500">
                  Leave date &amp; time empty to auto-schedule the next callback
                  from the call status (e.g. Not Answered → in 3 hours).
                </p>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Follow-up Note
                </label>
                <textarea
                  name="followUpNote"
                  value={followUpForm.followUpNote}
                  onChange={handleFollowUpChange}
                  rows={4}
                  placeholder="Example: Customer asked to call tomorrow evening."
                  className="w-full resize-none rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Reminder Date
                  </label>

                  <input
                    type="date"
                    name="nextFollowUpDate"
                    value={followUpForm.nextFollowUpDate}
                    onChange={handleFollowUpChange}
                    min={getTodayInIndia()}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Reminder Time
                  </label>

                  <input
                    type="time"
                    name="nextFollowUpTime"
                    value={followUpForm.nextFollowUpTime}
                    onChange={handleFollowUpChange}
                    min={
                      isTodayInIndia(followUpForm.nextFollowUpDate)
                        ? getCurrentIndiaTimeValue()
                        : undefined
                    }
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeFollowUpModal}
                  disabled={savingFollowUp}
                  className="rounded-2xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingFollowUp}
                  className="rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white hover:bg-[#10264F] disabled:opacity-60"
                >
                  {savingFollowUp ? "Saving..." : "Save Follow-up"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-slate-900">
                Schedule Site Visit
              </h3>

              <button
                onClick={closeScheduleModal}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-5 rounded-2xl bg-[#F8F5EF] p-4 text-sm text-slate-700">
              <p>
                <strong>Name:</strong> {scheduleUser?.name}
              </p>
              <p>
                <strong>Phone:</strong> {scheduleUser?.phone}
              </p>
              <p>
                <strong>Plot:</strong> {scheduleUser?.plotSize}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Scheduled By: {getCurrentLoggedInEmployee().employeeName}{" "}
                {getCurrentLoggedInEmployee().employeeId
                  ? `(${getCurrentLoggedInEmployee().employeeId})`
                  : ""}
              </p>
            </div>

            <form onSubmit={handleScheduleSubmit} className="grid gap-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Visit Date
                </label>
                <input
                  type="date"
                  name="date"
                  value={scheduleForm.date}
                  onChange={handleScheduleChange}
                  min={getTodayInIndia()}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Visit Executive
                </label>
                <select
                  name="executive"
                  value={scheduleForm.executive}
                  onChange={handleScheduleChange}
                  disabled={!scheduleForm.date}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
                >
                  <option value="">
                    {!scheduleForm.date
                      ? "Select visit date first"
                      : "Select Visit Executive"}
                  </option>

                  {visitExecutiveUsers.map((user) => (
                    <option
                      key={user._id || user.id || user.employeeId}
                      value={user.employeeId}
                    >
                      {user.employeeName || user.username} - {user.employeeId} -{" "}
                      {user.role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Visit Time
                </label>
                <select
                  name="time"
                  value={scheduleForm.time}
                  onChange={handleScheduleChange}
                  disabled={
                    !scheduleForm.date ||
                    !scheduleForm.executive ||
                    availabilityLoading
                  }
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
                >
                  <option value="">
                    {!scheduleForm.date
                      ? "Select visit date first"
                      : !scheduleForm.executive
                        ? "Select visit executive first"
                        : availabilityLoading
                          ? "Loading employee slots..."
                          : visibleAvailabilitySlots.length === 0
                            ? "No future slots available today"
                            : "Select Visit Time"}
                  </option>

                  {visibleAvailabilitySlots.map((slot) => (
                    <option
                      key={slot.time}
                      value={slot.time}
                      disabled={slot.status === "Busy"}
                    >
                      {formatIndianTime(slot.time)} - {slot.status}
                      {slot.status === "Busy" && slot.busyVisit?.name
                        ? ` (${slot.busyVisit.name})`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeScheduleModal}
                  className="rounded-2xl border border-slate-200 px-5 py-3 font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white transition hover:bg-[#10264F]"
                >
                  Schedule Visit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {cancelModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <AlertTriangle size={28} />
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Cancel User Enquiry?
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  This will mark the user as cancelled.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-600">
                Are you sure you want to cancel{" "}
                <span className="font-bold text-slate-900">
                  {cancelItem?.name}
                </span>
                ?
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeCancelModal}
                disabled={cancelling}
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Close
              </button>

              <button
                type="button"
                onClick={confirmCancelUser}
                disabled={cancelling}
                className="rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {cancelling ? "Cancelling..." : "Cancel User"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <Trash2 size={28} />
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Delete User?
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-600">
                Are you sure you want to delete{" "}
                <span className="font-bold text-slate-900">
                  {deleteItem?.name}
                </span>
                ?
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleting}
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Close
              </button>

              <button
                type="button"
                onClick={confirmDeleteUser}
                disabled={deleting}
                className="rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}

      {successModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                <CheckCircle size={28} />
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Site Visit Scheduled
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Site visit scheduled successfully for {successItem?.name}.
                </p>

                {successSchedule.date && successSchedule.time && (
                  <p className="mt-2 text-sm font-semibold text-emerald-700">
                    Scheduled Time:{" "}
                    {formatIndianSchedule(
                      successSchedule.date,
                      successSchedule.time,
                    )}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={closeSuccessModal}
                className="rounded-2xl bg-[#0C1B3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#10264F]"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {messageModal.open && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
                  messageModal.type === "success"
                    ? "bg-emerald-100 text-emerald-600"
                    : messageModal.type === "warning"
                      ? "bg-amber-100 text-amber-600"
                      : "bg-red-100 text-red-600"
                }`}
              >
                <AlertTriangle size={28} />
              </div>

              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-900">
                  {messageModal.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {messageModal.message}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={closeMessage}
                className="rounded-2xl bg-[#0C1B3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#10264F]"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;
