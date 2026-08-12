/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */

import React, { useEffect, useMemo, useState } from "react";
import {
  Phone,
  Search,
  CheckCircle,
  Clock,
  BellRing,
  Trash2,
  SquarePen,
  X,
  AlertTriangle,
  Plus,
  Eye,
} from "lucide-react";

import CommunicationHistory from "../../components/CommunicationHistory";
import usePagePermission from "../../hooks/usePagePermission";
import TablePagination from "../../components/TablePagination";

import {
  getFollowUps,
  getFollowUpSummary,
  getTodayReminders,
  createFollowUp,
  updateFollowUp,
  completeFollowUp,
  deleteFollowUp,
} from "../../api/followUpApi";

import { getUsers } from "../../api/userApi";

const emptyForm = {
  leadType: "User",
  leadId: "",
  name: "",
  phone: "",
  plotNo: "",
  plotSize: "",
  callStatus: "Not Answered",
  followUpNote: "",
  nextFollowUpDate: "",
  nextFollowUpTime: "",
};

const callStatusOptions = [
  "Pending Call",
  "Answered",
  "Not Answered",
  "Busy",
  "Switched Off",
  "Call Back Later",
  "Interested",
  "Not Interested",
];

const reminderStatusOptions = ["None", "Pending", "Done", "Missed"];

const leadTypeOptions = ["User", "Enquiry", "Customer"];

const statusClasses = {
  Answered: "bg-emerald-100 text-emerald-700",
  "Not Answered": "bg-red-100 text-red-700",
  Busy: "bg-amber-100 text-amber-700",
  "Switched Off": "bg-slate-100 text-slate-700",
  "Call Back Later": "bg-sky-100 text-sky-700",
  Interested: "bg-violet-100 text-violet-700",
  "Not Interested": "bg-orange-100 text-orange-700",
};

const reminderClasses = {
  None: "bg-slate-100 text-slate-700",
  Pending: "bg-amber-100 text-amber-700",
  Done: "bg-emerald-100 text-emerald-700",
  Missed: "bg-red-100 text-red-700",
};

const notificationStatusClasses = {
  PENDING: "bg-amber-100 text-amber-700",
  SENT: "bg-emerald-100 text-emerald-700",
  ACCEPTED: "bg-sky-100 text-sky-700",
  DELIVERED: "bg-emerald-100 text-emerald-700",
  READ: "bg-violet-100 text-violet-700",
  FAILED: "bg-red-100 text-red-700",
  SKIPPED: "bg-slate-100 text-slate-700",
};

const getNotificationStatus = (item = {}, channel = "email") => {
  const directKey = channel === "whatsapp" ? "whatsappStatus" : "emailStatus";

  return String(
    item.notifications?.[channel]?.status || item[directKey] || "PENDING",
  ).toUpperCase();
};

const formatNotificationStatus = (status = "") => {
  return String(status || "PENDING")
    .toUpperCase()
    .replaceAll("_", " ");
};

const NotificationBadge = ({ label, status }) => {
  const finalStatus = formatNotificationStatus(status);

  return (
    <div className="flex items-center gap-2">
      <span className="w-16 text-xs font-semibold text-slate-500">{label}</span>

      <span
        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
          notificationStatusClasses[status] || "bg-slate-100 text-slate-700"
        }`}
      >
        {finalStatus}
      </span>
    </div>
  );
};

const getToday = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDate = (dateValue = "") => {
  if (!dateValue) return "-";

  const date = new Date(`${dateValue}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const normalizeFollowUp = (item = {}) => ({
  id: item._id || item.id || "",
  leadType: item.leadType || "User",
  leadId: item.leadId || "",
  name: item.name || "",
  phone: item.phone || "",
  plotNo: item.plotNo || "",
  plotSize: item.plotSize || "",
  callStatus: item.callStatus || "Not Answered",
  followUpNote: item.followUpNote || "",
  nextFollowUpDate: item.nextFollowUpDate || "",
  nextFollowUpTime: item.nextFollowUpTime || "",
  reminderStatus: item.reminderStatus || "None",
  calledByEmployee: item.calledByEmployee || {},
  createdAt: item.createdAt || "",

  notifications: item.notifications || {},
  emailStatus: getNotificationStatus(item, "email"),
  whatsappStatus: getNotificationStatus(item, "whatsapp"),
  notificationUpdatedAt: item.notificationUpdatedAt || "",
});

const FollowUpList = () => {
  const { canView, canAdd, canEdit, canDelete } =
    usePagePermission("Follow Ups");

  const [followUps, setFollowUps] = useState([]);
  const [todayReminders, setTodayReminders] = useState([]);
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);

  const [summary, setSummary] = useState({
    totalCalls: 0,
    answeredCalls: 0,
    notAnsweredCalls: 0,
    busyCalls: 0,
    callBackLaterCalls: 0,
    pendingReminders: 0,
    doneReminders: 0,
    missedReminders: 0,
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [callStatusFilter, setCallStatusFilter] = useState("");
  const [reminderStatusFilter, setReminderStatusFilter] = useState("");
  const [leadTypeFilter, setLeadTypeFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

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

  const [loading, setLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedFollowUp, setSelectedFollowUp] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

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

  const normalizeUserOption = (item = {}) => ({
    id: item._id || item.id || "",
    name: item.name || "",
    phone: item.phone || "",
    plotNo: item.plotNo || item.plotId?.plotNo || "",
    plotSize:
      item.plotSize ||
      (item.plotId
        ? `${item.plotId.plotNo} - ${item.plotId.size} Sq.Yds - ${item.plotId.facing}`
        : ""),
  });

  const fetchRegisteredUsers = async () => {
    try {
      setUsersLoading(true);

      const result = await getUsers({
        page: 1,
        limit: 500,
        search: "",
        plotSize: "",
      });

      const data = Array.isArray(result?.data?.users)
        ? result.data.users
        : Array.isArray(result?.users)
          ? result.users
          : Array.isArray(result?.data)
            ? result.data
            : [];

      setRegisteredUsers(data.map(normalizeUserOption));
    } catch (error) {
      console.error("Fetch registered users error:", error);
      setRegisteredUsers([]);
    } finally {
      setUsersLoading(false);
    }
  };

  const handleLeadTypeChange = (event) => {
    const leadType = event.target.value;

    setFormData((prev) => ({
      ...prev,
      leadType,
      leadId: "",
      name: "",
      phone: "",
      plotNo: "",
      plotSize: "",
    }));
  };

  const handleUserSelect = (event) => {
    const userId = event.target.value;

    const selectedUser = registeredUsers.find((user) => user.id === userId);

    if (!selectedUser) {
      setFormData((prev) => ({
        ...prev,
        leadId: "",
        name: "",
        phone: "",
        plotNo: "",
        plotSize: "",
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      leadType: "User",
      leadId: selectedUser.id,
      name: selectedUser.name,
      phone: selectedUser.phone,
      plotNo: selectedUser.plotNo,
      plotSize: selectedUser.plotSize,
    }));
  };

  const fetchFollowUps = async () => {
    if (!canView) return;

    try {
      setLoading(true);

      const result = await getFollowUps({
        page,
        limit,
        search: searchTerm,
        callStatus: callStatusFilter,
        reminderStatus: reminderStatusFilter,
        nextFollowUpDate: dateFilter,
        leadType: leadTypeFilter,
      });

      const data = Array.isArray(result?.data?.followUps)
        ? result.data.followUps
        : Array.isArray(result?.followUps)
          ? result.followUps
          : Array.isArray(result?.data)
            ? result.data
            : [];

      setFollowUps(data.map(normalizeFollowUp));

      if (result?.data?.pagination) {
        setPagination(result.data.pagination);
      }
    } catch (error) {
      console.error("Fetch follow-ups error:", error);

      showMessage({
        type: "error",
        title: "Follow-ups Load Failed",
        message: getErrorMessage(error, "Failed to load follow-ups."),
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    if (!canView) return;

    try {
      const result = await getFollowUpSummary();
      setSummary(result?.data || result || {});
    } catch (error) {
      console.error("Fetch follow-up summary error:", error);
    }
  };

  const fetchTodayReminders = async () => {
    if (!canView) return;

    try {
      const result = await getTodayReminders();

      const data = Array.isArray(result?.data)
        ? result.data
        : Array.isArray(result)
          ? result
          : [];

      setTodayReminders(data.map(normalizeFollowUp));
    } catch (error) {
      console.error("Fetch today reminders error:", error);
    }
  };

  const fetchAllData = async () => {
    await Promise.allSettled([
      fetchFollowUps(),
      fetchSummary(),
      fetchTodayReminders(),
    ]);
  };

  useEffect(() => {
    if (!canView) return;

    const timer = setTimeout(() => {
      fetchFollowUps();
    }, 400);

    return () => clearTimeout(timer);
  }, [
    canView,
    page,
    limit,
    searchTerm,
    callStatusFilter,
    reminderStatusFilter,
    leadTypeFilter,
    dateFilter,
  ]);

  useEffect(() => {
    if (!canView) return;

    fetchSummary();
    fetchTodayReminders();
  }, [canView]);

  useEffect(() => {
    setPage(1);
  }, [
    searchTerm,
    callStatusFilter,
    reminderStatusFilter,
    leadTypeFilter,
    dateFilter,
    limit,
  ]);

  const summaryCards = useMemo(
    () => [
      {
        title: "Total Calls",
        value: summary.totalCalls || 0,
        subtitle: "All follow-up calls",
        icon: Phone,
        iconWrap: "bg-[#0C1B3A]/10 text-[#0C1B3A]",
      },
      {
        title: "Answered",
        value: summary.answeredCalls || 0,
        subtitle: "Customer answered",
        icon: CheckCircle,
        iconWrap: "bg-emerald-100 text-emerald-700",
      },
      {
        title: "Not Answered",
        value: summary.notAnsweredCalls || 0,
        subtitle: "No response calls",
        icon: AlertTriangle,
        iconWrap: "bg-red-100 text-red-700",
      },
      {
        title: "Pending Reminders",
        value: summary.pendingReminders || 0,
        subtitle: "Need callback",
        icon: BellRing,
        iconWrap: "bg-amber-100 text-amber-700",
      },
    ],
    [summary],
  );

  const recentTodayReminders = useMemo(() => {
    return [...todayReminders]
      .sort((a, b) => {
        const aDate = new Date(a.createdAt || 0).getTime();
        const bDate = new Date(b.createdAt || 0).getTime();

        return bDate - aDate;
      })
      .slice(0, 3);
  }, [todayReminders]);

  const openAddModal = async () => {
    if (!canAdd) {
      showMessage({
        type: "warning",
        title: "Permission Denied",
        message: "You don't have permission to add follow-up.",
      });
      return;
    }

    setModalMode("add");
    setSelectedFollowUp(null);
    setFormData(emptyForm);
    setIsModalOpen(true);

    await fetchRegisteredUsers();
  };

  const openViewModal = (followUp) => {
    if (!canView) return;

    setModalMode("view");
    setSelectedFollowUp(followUp);
    setFormData({
      leadType: followUp.leadType || "User",
      leadId: followUp.leadId || "",
      name: followUp.name || "",
      phone: followUp.phone || "",
      plotNo: followUp.plotNo || "",
      plotSize: followUp.plotSize || "",
      callStatus: followUp.callStatus || "Not Answered",
      followUpNote: followUp.followUpNote || "",
      nextFollowUpDate: followUp.nextFollowUpDate || "",
      nextFollowUpTime: followUp.nextFollowUpTime || "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (followUp) => {
    if (!canEdit) {
      showMessage({
        type: "warning",
        title: "Permission Denied",
        message: "You don't have permission to edit follow-up.",
      });
      return;
    }

    setModalMode("edit");
    setSelectedFollowUp(followUp);
    setFormData({
      leadType: followUp.leadType || "User",
      leadId: followUp.leadId || "",
      name: followUp.name || "",
      phone: followUp.phone || "",
      plotNo: followUp.plotNo || "",
      plotSize: followUp.plotSize || "",
      callStatus: followUp.callStatus || "Not Answered",
      followUpNote: followUp.followUpNote || "",
      nextFollowUpDate: followUp.nextFollowUpDate || "",
      nextFollowUpTime: followUp.nextFollowUpTime || "",
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalMode("add");
    setSelectedFollowUp(null);
    setFormData(emptyForm);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.leadId.trim()) {
      showMessage({
        type: "warning",
        title: "Lead ID Required",
        message: "Please enter lead id.",
      });
      return;
    }

    if (!formData.name.trim() || !formData.phone.trim()) {
      showMessage({
        type: "warning",
        title: "Required Fields Missing",
        message: "Please enter name and phone number.",
      });
      return;
    }

    try {
      const payload = {
        leadType: formData.leadType,
        leadId: formData.leadId.trim(),
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        plotNo: formData.plotNo.trim(),
        plotSize: formData.plotSize.trim(),
        callStatus: formData.callStatus,
        followUpNote: formData.followUpNote.trim(),
        nextFollowUpDate: formData.nextFollowUpDate,
        nextFollowUpTime: formData.nextFollowUpTime,
      };

      if (modalMode === "add") {
        await createFollowUp(payload);
      }

      if (modalMode === "edit" && selectedFollowUp) {
        await updateFollowUp(selectedFollowUp.id, payload);
      }

      closeModal();

      setSearchTerm("");
      setCallStatusFilter("");
      setReminderStatusFilter("");
      setLeadTypeFilter("");
      setDateFilter("");
      setPage(1);

      await fetchAllData();
      showMessage({
        type: "success",
        title: "Success",
        message:
          modalMode === "add"
            ? "Follow-up created successfully."
            : "Follow-up updated successfully.",
      });
    } catch (error) {
      console.error("Save follow-up error:", error);

      showMessage({
        type: "error",
        title: "Save Failed",
        message: getErrorMessage(error, "Failed to save follow-up."),
      });
    }
  };

  const handleCompleteReminder = async (followUp) => {
    if (!canEdit) {
      showMessage({
        type: "warning",
        title: "Permission Denied",
        message: "You don't have permission to complete reminder.",
      });
      return;
    }

    try {
      await completeFollowUp(followUp.id);
      await fetchAllData();

      showMessage({
        type: "success",
        title: "Reminder Completed",
        message: "Follow-up reminder marked as done.",
      });
    } catch (error) {
      console.error("Complete follow-up error:", error);

      showMessage({
        type: "error",
        title: "Complete Failed",
        message: getErrorMessage(error, "Failed to complete reminder."),
      });
    }
  };

  const openDeleteModal = (followUp) => {
    if (!canDelete) {
      showMessage({
        type: "warning",
        title: "Permission Denied",
        message: "You don't have permission to delete follow-up.",
      });
      return;
    }

    setDeleteItem(followUp);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;

    setDeleteItem(null);
    setDeleteModalOpen(false);
  };

  const confirmDelete = async () => {
    if (!deleteItem) return;

    try {
      setDeleting(true);
      await deleteFollowUp(deleteItem.id);
      closeDeleteModal();
      await fetchAllData();

      showMessage({
        type: "success",
        title: "Deleted",
        message: "Follow-up deleted successfully.",
      });
    } catch (error) {
      console.error("Delete follow-up error:", error);

      showMessage({
        type: "error",
        title: "Delete Failed",
        message: getErrorMessage(error, "Failed to delete follow-up."),
      });
    } finally {
      setDeleting(false);
    }
  };

  if (!canView) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-slate-600 shadow-sm">
        You don't have permission to view Follow Ups.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="w-full flex-1">
          <div className="flex min-h-[120px] w-full flex-col justify-center rounded-[2rem] bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#0C1B3A] p-8 text-white shadow-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#C89B3C]">
              Follow-up Management
            </p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight">
              Track every customer call, response status and callback reminder.
            </h2>
          </div>
        </div>

        {canAdd && (
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-[#10264F]"
          >
            <Plus size={18} />
            Add Follow-up
          </button>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <div
            key={card.title}
            className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  {card.title}
                </p>
                <h3 className="mt-3 text-3xl font-bold text-[#0C1B3A]">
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

      {recentTodayReminders.length > 0 && (
        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-[#0C1B3A]">
                Today's Callback Reminders
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Showing latest 3 callback reminders. Full list is available in
                the table below.{" "}
              </p>
            </div>
            <span className="rounded-full bg-amber-100 px-4 py-1 text-sm font-bold text-amber-700">
              {todayReminders.length} due
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {recentTodayReminders.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#0C1B3A]">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{item.phone}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusClasses[item.callStatus] ||
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {item.callStatus}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-[#C89B3C]">
                  <Clock size={14} />
                  {formatDate(item.nextFollowUpDate)} {item.nextFollowUpTime}
                </div>

                {item.followUpNote && (
                  <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                    {item.followUpNote}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openViewModal(item)}
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-100 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-200"
                  >
                    <Eye size={14} />
                    View
                  </button>

                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => handleCompleteReminder(item)}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-200"
                    >
                      <CheckCircle size={14} />
                      Mark Done
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-col gap-4">
          <div className="flex w-full flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex w-full flex-col gap-3 md:flex-row md:flex-wrap">
              <div className="flex w-full items-center gap-3 rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3 md:max-w-md">
                <Search size={18} className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Search name, phone, plot, note..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>

              <select
                value={leadTypeFilter}
                onChange={(e) => setLeadTypeFilter(e.target.value)}
                className="rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3 text-sm text-slate-700 outline-none"
              >
                <option value="">All Lead Types</option>
                {leadTypeOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={callStatusFilter}
                onChange={(e) => setCallStatusFilter(e.target.value)}
                className="rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3 text-sm text-slate-700 outline-none"
              >
                <option value="">All Call Status</option>
                {callStatusOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={reminderStatusFilter}
                onChange={(e) => setReminderStatusFilter(e.target.value)}
                className="rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3 text-sm text-slate-700 outline-none"
              >
                <option value="">All Reminder Status</option>
                {reminderStatusOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={dateFilter}
                min={getToday()}
                onChange={(e) => setDateFilter(e.target.value)}
                className="rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3 text-sm text-slate-700 outline-none"
              />

              <button
                type="button"
                onClick={() => setDateFilter(getToday())}
                className="rounded-2xl border border-[#E7E2D8] bg-white px-4 py-3 text-sm font-bold text-[#0C1B3A] transition hover:bg-[#F8F5EF]"
              >
                Today
              </button>
            </div>
          </div>

          <TablePagination
            loading={loading}
            page={pagination.page}
            limit={limit}
            totalItems={pagination.totalItems}
            totalPages={pagination.totalPages}
            currentCount={followUps.length}
            itemLabel="follow-ups"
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
          <table className="min-w-[1350px] w-full text-left">
            <thead>
              <tr className="bg-[#F8F5EF] text-sm text-slate-500">
                <th className="rounded-l-2xl px-4 py-4 font-semibold">ID</th>
                <th className="px-4 py-4 font-semibold">Lead</th>
                <th className="px-4 py-4 font-semibold">Phone</th>
                <th className="px-4 py-4 font-semibold">Plot</th>
                <th className="px-4 py-4 font-semibold">Call Status</th>
                <th className="px-4 py-4 font-semibold">Reminder</th>
                <th className="px-4 py-4 font-semibold">Called By</th>
                <th className="px-4 py-4 font-semibold">Note</th>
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
                    colSpan="10"
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    Loading follow-ups...
                  </td>
                </tr>
              ) : followUps.length > 0 ? (
                followUps.map((item, index) => (
                  <tr key={item.id} className="transition hover:bg-[#FBF8F2]">
                    <td className="px-4 py-4 text-sm font-medium text-slate-700">
                      #{(pagination.page - 1) * pagination.limit + index + 1}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      <div className="font-bold text-[#0C1B3A]">
                        {item.name}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {item.leadType} · {item.leadId}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {item.phone}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      <div className="font-semibold">
                        {item.plotNo || "General"}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {item.plotSize || "-"}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusClasses[item.callStatus] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {item.callStatus}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          reminderClasses[item.reminderStatus] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {item.reminderStatus}
                      </span>

                      {(item.nextFollowUpDate || item.nextFollowUpTime) && (
                        <div className="mt-2 text-xs text-slate-500">
                          {formatDate(item.nextFollowUpDate)}{" "}
                          {item.nextFollowUpTime || ""}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      <div className="font-semibold">
                        {item.calledByEmployee?.employeeName || "Admin"}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {item.calledByEmployee?.role || "Admin"}
                        {item.calledByEmployee?.employeeId
                          ? ` · ${item.calledByEmployee.employeeId}`
                          : ""}
                      </div>
                    </td>

                    <td className="max-w-[280px] px-4 py-4 text-sm text-slate-600">
                      <div className="line-clamp-2">
                        {item.followUpNote || "-"}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      <div className="flex min-w-[170px] flex-col gap-2">
                        <NotificationBadge
                          label="Email"
                          status={item.emailStatus}
                        />
                        <NotificationBadge
                          label="whatsapp"
                          status={item.whatsappStatus}
                        />
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {canEdit && item.reminderStatus === "Pending" && (
                          <button
                            onClick={() => handleCompleteReminder(item)}
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-200"
                          >
                            <CheckCircle size={14} />
                            Done
                          </button>
                        )}

                        <button
                          onClick={() => openViewModal(item)}
                          className="inline-flex items-center gap-2 rounded-xl bg-sky-100 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-200"
                        >
                          <Eye size={14} />
                          View
                        </button>

                        {canEdit && (
                          <button
                            onClick={() => openEditModal(item)}
                            className="inline-flex items-center gap-2 rounded-xl bg-violet-100 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-200"
                          >
                            <SquarePen size={14} />
                            Edit
                          </button>
                        )}

                        {canDelete && (
                          <button
                            onClick={() => openDeleteModal(item)}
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
                    colSpan="10"
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    No follow-ups found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/40 px-3 py-4">
    <div className="flex h-[92vh] w-full max-w-6xl min-w-0 flex-col overflow-hidden rounded-3xl bg-white shadow-xl">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
        <h3 className="truncate text-xl font-bold text-slate-900 sm:text-2xl">
          {modalMode === "add"
            ? "Add Follow-up"
            : modalMode === "edit"
              ? "Edit Follow-up"
              : "View Follow-up"}
        </h3>

        <button
          type="button"
          onClick={closeModal}
          className="shrink-0 rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
        >
          <X size={20} />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 py-5 sm:px-6">
          <div className="grid min-w-0 gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <select
                name="leadType"
                value={formData.leadType}
                onChange={handleLeadTypeChange}
                disabled={modalMode === "edit" || modalMode === "view"}
                className="w-full min-w-0 rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
              >
                {leadTypeOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              {formData.leadType === "User" && modalMode === "add" ? (
                <select
                  value={formData.leadId}
                  onChange={handleUserSelect}
                  className="w-full min-w-0 rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                >
                  <option value="">
                    {usersLoading ? "Loading users..." : "Select registered user"}
                  </option>

                  {registeredUsers.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} - {user.phone} - {user.plotNo || "No Plot"}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  name="leadId"
                  value={formData.leadId}
                  onChange={handleChange}
                  placeholder="Lead ID"
                  disabled={modalMode === "edit" || modalMode === "view"}
                  className="w-full min-w-0 rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
                />
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={modalMode === "view"}
                readOnly={formData.leadType === "User" && Boolean(formData.leadId)}
                placeholder="Customer Name"
                className="w-full min-w-0 rounded-2xl border border-slate-200 px-4 py-3 outline-none read-only:bg-slate-100 disabled:bg-slate-100"
              />

              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={modalMode === "view"}
                readOnly={formData.leadType === "User" && Boolean(formData.leadId)}
                placeholder="Phone Number"
                className="w-full min-w-0 rounded-2xl border border-slate-200 px-4 py-3 outline-none read-only:bg-slate-100 disabled:bg-slate-100"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                name="plotNo"
                value={formData.plotNo}
                onChange={handleChange}
                disabled={modalMode === "view"}
                placeholder="Plot No"
                className="w-full min-w-0 rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
              />

              <input
                name="plotSize"
                value={formData.plotSize}
                onChange={handleChange}
                disabled={modalMode === "view"}
                placeholder="Plot Size"
                className="w-full min-w-0 rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
              />
            </div>

            <select
              name="callStatus"
              value={formData.callStatus}
              onChange={handleChange}
              disabled={modalMode === "view"}
              className="w-full min-w-0 rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
            >
              {callStatusOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <textarea
              name="followUpNote"
              value={formData.followUpNote}
              onChange={handleChange}
              disabled={modalMode === "view"}
              placeholder="Follow-up note"
              rows={4}
              className="w-full min-w-0 resize-none rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
            />

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Next Follow-up Date
                </label>

                <input
                  type="date"
                  name="nextFollowUpDate"
                  value={formData.nextFollowUpDate}
                  min={getToday()}
                  onChange={handleChange}
                  disabled={modalMode === "view"}
                  className="w-full min-w-0 rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Next Follow-up Time
                </label>

                <input
                  type="time"
                  name="nextFollowUpTime"
                  value={formData.nextFollowUpTime}
                  onChange={handleChange}
                  disabled={modalMode === "view"}
                  className="w-full min-w-0 rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
                />
              </div>
            </div>

            {modalMode === "view" && selectedFollowUp && (
              <div className="min-w-0 overflow-hidden rounded-2xl">
                <div className="min-w-0 overflow-x-auto pb-2">
                  <div className="min-w-[760px] md:min-w-0">
                    <CommunicationHistory
                      title="Follow-up Communication History"
                      followUpId={selectedFollowUp.id}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 justify-end gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={closeModal}
            className="rounded-2xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
          >
            {modalMode === "view" ? "Close" : "Cancel"}
          </button>

          {modalMode !== "view" && (
            <button
              type="submit"
              className="rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white hover:bg-[#10264F]"
            >
              {modalMode === "add" ? "Save Follow-up" : "Update Follow-up"}
            </button>
          )}
        </div>
      </form>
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
                  Delete Follow-up?
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-600">
                Are you sure you want to delete follow-up for{" "}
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
                onClick={confirmDelete}
                disabled={deleting}
                className="rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {messageModal.open && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-xl">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  messageModal.type === "success"
                    ? "bg-emerald-100 text-emerald-700"
                    : messageModal.type === "warning"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-red-100 text-red-700"
                }`}
              >
                {messageModal.type === "success" ? (
                  <CheckCircle size={24} />
                ) : (
                  <AlertTriangle size={24} />
                )}
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {messageModal.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {messageModal.message}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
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

export default FollowUpList;
