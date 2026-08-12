import React, { useCallback, useEffect, useMemo, useState } from "react";
import usePagePermission from "../../hooks/usePagePermission";
import { getSiteVisitAvailability } from "../../api/siteVisitApi";
import TablePagination from "../../components/TablePagination";

import {
  getEnquiries,
  createEnquiry,
  updateEnquiry,
  deleteEnquiry,
} from "../../api/enquiryApi";

import { getPlots } from "../../api/plotApi";
import { getRoleUsers } from "../../api/roleUserApi";
import { getRoleMasters } from "../../api/roleMasterApi";

import {
  ClipboardList,
  Search,
  Filter,
  CalendarDays,
  Eye,
  SquarePen,
  Trash2,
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

const formatIndianDate = (dateValue = "") => {
  if (!dateValue) return "Pending";

  const date = new Date(`${dateValue}T00:00:00+05:30`);

  return date.toLocaleDateString("en-IN", {
    timeZone: INDIA_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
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
  city: "",
  visitDate: "",
  visitTime: "",
  executive: "",
  executiveEmployeeId: "",
  executiveRoleUserId: "",
  // plotNo: "",
};

const statusClasses = {
  New: "bg-sky-100 text-sky-700",
  "Follow-up": "bg-amber-100 text-amber-700",
  Interested: "bg-emerald-100 text-emerald-700",
  "Site Visit Booked": "bg-violet-100 text-violet-700",
};

const AllEnquiries = () => {
  const { canView, canAdd, canEdit, canDelete } =
    usePagePermission("All Enquiries");

  const [enquiryData, setEnquiryData] = useState([]);
  const [plots, setPlots] = useState([]);
  const [executiveUsers, setExecutiveUsers] = useState([]);
  const [roleMasters, setRoleMasters] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [cityFilter, setCityFilter] = useState("All Cities");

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
    totalEnquiries: 0,
    scheduledVisits: 0,
    pendingVisits: 0,
    callHandlers: 0,
  });

  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [availabilitySlots, setAvailabilitySlots] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);

  const [formError, setFormError] = useState({
    title: "",
    message: "",
    fields: [],
  });

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [messageModal, setMessageModal] = useState({
    open: false,
    type: "error",
    title: "",
    message: "",
  });

  const showMessage = useCallback(({ type = "error", title, message }) => {
    setMessageModal({
      open: true,
      type,
      title,
      message,
    });
  }, []);

  const closeMessage = useCallback(() => {
    setMessageModal({
      open: false,
      type: "error",
      title: "",
      message: "",
    });
  }, []);

  const getErrorMessage = useCallback(
    (error, fallback = "Something went wrong.") => {
      return (
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        fallback
      );
    },
    [],
  );

  const normalizeArray = useCallback((result) => {
    if (Array.isArray(result)) return result;
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.data?.data)) return result.data.data;
    if (Array.isArray(result?.enquiries)) return result.enquiries;
    if (Array.isArray(result?.plots)) return result.plots;
    if (Array.isArray(result?.users)) return result.users;
    if (Array.isArray(result?.roleUsers)) return result.roleUsers;
    if (Array.isArray(result?.roles)) return result.roles;
    return [];
  }, []);

  const normalizeText = useCallback((value) => {
    return String(value || "")
      .trim()
      .toLowerCase();
  }, []);

  const getHandledByName = (enquiry) => {
    return enquiry.handledByEmployee?.employeeName || enquiry.handledBy || "";
  };

  const getHandledByEmployeeId = (enquiry) => {
    return (
      enquiry.handledByEmployee?.employeeId || enquiry.handledByEmployeeId || ""
    );
  };

  const getHandledByRole = (enquiry) => {
    return enquiry.handledByEmployee?.role || enquiry.handledByRole || "";
  };

  const getAssignedEmployeeName = (enquiry) => {
    return enquiry.assignedEmployee?.employeeName || enquiry.executive || "";
  };

  const getAssignedEmployeeId = (enquiry) => {
    return (
      enquiry.assignedEmployee?.employeeId || enquiry.executiveEmployeeId || ""
    );
  };

  const getAssignedEmployeeRole = (enquiry) => {
    return enquiry.assignedEmployee?.role || "";
  };

  const getPermissionForPage = useCallback(
    (role, pageName) => {
      if (!role) return null;

      return role.permissions?.find(
        (permission) =>
          normalizeText(permission.page) === normalizeText(pageName),
      );
    },
    [normalizeText],
  );

  const hasPagePermission = useCallback(
    (role, pageName, actionName = "add") => {
      const permission = getPermissionForPage(role, pageName);

      if (!permission) return false;

      return Boolean(permission[actionName]);
    },
    [getPermissionForPage],
  );

  const fetchEnquiries = useCallback(async () => {
    const result = await getEnquiries({
      page,
      limit,
      search: searchTerm,
      city: cityFilter,
    });

    const enquiries = Array.isArray(result?.data?.enquiries)
      ? result.data.enquiries
      : Array.isArray(result?.enquiries)
        ? result.enquiries
        : normalizeArray(result);

    setEnquiryData(enquiries);

    if (result?.data?.pagination) {
      setPagination(result.data.pagination);
    }

    if (result?.data?.summary) {
      setSummary(result.data.summary);
    }
  }, [page, limit, searchTerm, cityFilter, normalizeArray]);

  const fetchPlots = useCallback(async () => {
    const result = await getPlots({
      page: 1,
      limit: 500,
      search: "",
      status: "",
      facing: "",
    });

    const data = Array.isArray(result?.data?.plots)
      ? result.data.plots
      : Array.isArray(result?.plots)
        ? result.plots
        : normalizeArray(result);

    setPlots(data);
  }, [normalizeArray]);

  const fetchRoleMasters = useCallback(async () => {
    try {
      const result = await getRoleMasters({
        page: 1,
        limit: 100,
        search: "",
      });

      const data = Array.isArray(result?.data?.roles)
        ? result.data.roles
        : Array.isArray(result?.roles)
          ? result.roles
          : normalizeArray(result);

      setRoleMasters(data);
    } catch (error) {
      console.error("Fetch role masters error:", error);
      setRoleMasters([]);
    }
  }, [normalizeArray]);

  const fetchExecutiveUsers = useCallback(async () => {
    try {
      const result = await getRoleUsers({
        page: 1,
        limit: 100,
        search: "",
        access: "",
      });

      const data = Array.isArray(result?.data?.roleUsers)
        ? result.data.roleUsers
        : Array.isArray(result?.roleUsers)
          ? result.roleUsers
          : normalizeArray(result);

      const activeUsers = data.filter((user) => user.isActive !== false);
      setExecutiveUsers(activeUsers);
    } catch (error) {
      console.error("Fetch executives error:", error);
      setExecutiveUsers([]);
    }
  }, [normalizeArray]);

  const fetchAllData = useCallback(
    async ({ showLoader = false } = {}) => {
      try {
        if (showLoader) {
          setLoading(true);
        }

        await Promise.allSettled([
          fetchEnquiries(),
          fetchPlots(),
          fetchRoleMasters(),
          fetchExecutiveUsers(),
        ]);
      } catch (error) {
        console.error("Fetch data error:", error);

        showMessage({
          type: "error",
          title: "Load Failed",
          message: getErrorMessage(error, "Failed to load enquiries."),
        });
      } finally {
        if (showLoader) {
          setLoading(false);
        }
      }
    },
    [
      fetchEnquiries,
      fetchPlots,
      fetchRoleMasters,
      fetchExecutiveUsers,
      getErrorMessage,
      showMessage,
    ],
  );

  useEffect(() => {
    if (!canView) return undefined;

    const timer = window.setTimeout(() => {
      Promise.allSettled([
        fetchPlots(),
        fetchRoleMasters(),
        fetchExecutiveUsers(),
      ]).catch((error) => {
        console.error("Initial dropdown data fetch error:", error);
      });
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [canView, fetchPlots, fetchRoleMasters, fetchExecutiveUsers]);

  useEffect(() => {
    if (!canView) return undefined;

    const timer = window.setTimeout(async () => {
      try {
        setLoading(true);
        await fetchEnquiries();
      } catch (error) {
        console.error("Fetch enquiries error:", error);
        setEnquiryData([]);

        showMessage({
          type: "error",
          title: "Load Failed",
          message: getErrorMessage(error, "Failed to load enquiries."),
        });
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => {
      window.clearTimeout(timer);
    };
  }, [canView, fetchEnquiries, getErrorMessage, showMessage]);

  const visitExecutiveUsers = useMemo(() => {
    if (!roleMasters.length) {
      return executiveUsers;
    }

    return executiveUsers.filter((user) => {
      const userRole = roleMasters.find(
        (role) => normalizeText(role.role) === normalizeText(user.role),
      );

      return hasPagePermission(userRole, "Site Visits", "add");
    });
  }, [executiveUsers, roleMasters, normalizeText, hasPagePermission]);

  const visibleAvailabilitySlots = useMemo(() => {
    return availabilitySlots.filter(
      (slot) => !isPastTimeForToday(formData.visitDate, slot.time),
    );
  }, [availabilitySlots, formData.visitDate]);

  const selectedPlot = useMemo(() => {
    return plots.find((plot) => plot.plotNo === formData.plotNo);
  }, [plots, formData.plotNo]);

  const isFieldInvalid = (fieldName) => {
    return formError.fields.includes(fieldName);
  };

  const fieldClass = (fieldName) => {
    return `w-full rounded-2xl border px-4 py-3 outline-none disabled:bg-slate-100 ${
      isFieldInvalid(fieldName)
        ? "border-red-300 bg-red-50"
        : "border-slate-200"
    }`;
  };

  const cityOptions = [
    "All Cities",
    ...new Set(enquiryData.map((item) => item.city).filter(Boolean)),
  ];

  const telecallerPerformance = useMemo(() => {
    const performanceMap = {};

    enquiryData.forEach((enquiry) => {
      const employeeName = getHandledByName(enquiry);
      const employeeId = getHandledByEmployeeId(enquiry);
      const role = getHandledByRole(enquiry);

      if (!employeeName && !employeeId) return;

      const key = employeeId || employeeName;

      if (!performanceMap[key]) {
        performanceMap[key] = {
          employeeName: employeeName || "Employee",
          employeeId,
          role: role || "Employee",
          enquiryCount: 0,
          scheduledCount: 0,
        };
      }

      performanceMap[key].enquiryCount += 1;

      if (enquiry.visitDate && enquiry.visitTime) {
        performanceMap[key].scheduledCount += 1;
      }
    });

    return Object.values(performanceMap).sort(
      (a, b) => b.enquiryCount - a.enquiryCount,
    );
  }, [enquiryData]);

  const summaryCards = [
    {
      id: 1,
      title: "Total Enquiries",
      value: summary.totalEnquiries,
      subtitle: "All enquiries",
      icon: ClipboardList,
      iconWrap: "bg-[#0C1B3A]/10 text-[#0C1B3A]",
    },
    {
      id: 2,
      title: "Scheduled Visits",
      value: summary.scheduledVisits,
      subtitle: "Enquiries with visit date and time",
      icon: CalendarDays,
      iconWrap: "bg-violet-100 text-violet-700",
    },
    {
      id: 3,
      title: "Pending Visits",
      value: summary.pendingVisits,
      subtitle: "Date and time not assigned",
      icon: Filter,
      iconWrap: "bg-amber-100 text-amber-700",
    },
    {
      id: 4,
      title: "Call Handlers",
      value: summary.callHandlers,
      subtitle: "Employees handled calls",
      icon: PhoneCall,
      iconWrap: "bg-emerald-100 text-emerald-700",
    },
  ];

  const resetForm = () => {
    setFormData(emptyForm);
    setSelectedEnquiry(null);
    setAvailabilitySlots([]);
    setAvailabilityLoading(false);
    setFormError({
      title: "",
      message: "",
      fields: [],
    });
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const openAddModal = () => {
    if (!canAdd) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to add enquiry.",
      });
      return;
    }

    resetForm();
    setModalMode("add");
    setIsModalOpen(true);
  };

  const fetchVisitAvailability = async (date, executiveEmployeeId) => {
    if (!date || !executiveEmployeeId) {
      setAvailabilitySlots([]);
      return;
    }

    const selectedExecutive = visitExecutiveUsers.find(
      (user) => user.employeeId === executiveEmployeeId,
    );

    if (!selectedExecutive) {
      setAvailabilitySlots([]);
      return;
    }

    try {
      setAvailabilityLoading(true);

      const result = await getSiteVisitAvailability({
        date,
        employeeId: selectedExecutive.employeeId,
        roleUserId: selectedExecutive._id || selectedExecutive.id,
      });

      const slots =
        result?.data?.slots || result?.slots || result?.data?.data?.slots || [];

      setAvailabilitySlots(slots);
    } catch (error) {
      console.error("Fetch enquiry visit availability error:", error);
      setAvailabilitySlots([]);

      showMessage({
        type: "error",
        title: "Availability Load Failed",
        message: getErrorMessage(
          error,
          "Failed to load selected executive availability.",
        ),
      });
    } finally {
      setAvailabilityLoading(false);
    }
  };

  const fillForm = async (enquiry) => {
    const nextForm = {
      name: enquiry.name || "",
      phone: enquiry.phone || "",
      city: enquiry.city || "",
      visitDate: enquiry.visitDate || "",
      visitTime: enquiry.visitTime || "",
      executive:
        enquiry.assignedEmployee?.employeeId ||
        enquiry.executiveEmployeeId ||
        "",
      executiveEmployeeId:
        enquiry.assignedEmployee?.employeeId ||
        enquiry.executiveEmployeeId ||
        "",
      executiveRoleUserId:
        enquiry.assignedEmployee?.roleUserId ||
        enquiry.executiveRoleUserId ||
        "",
      plotNo: enquiry.plotNo || "",
    };

    setSelectedEnquiry(enquiry);
    setFormData(nextForm);

    if (nextForm.visitDate && nextForm.executive) {
      await fetchVisitAvailability(nextForm.visitDate, nextForm.executive);
    }
  };

  const openViewModal = async (enquiry) => {
    if (!canView) return;

    await fillForm(enquiry);
    setModalMode("view");
    setIsModalOpen(true);
  };

  const openEditModal = async (enquiry) => {
    if (!canEdit) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to edit enquiry.",
      });
      return;
    }

    await fillForm(enquiry);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const openDeleteModal = (enquiry) => {
    if (!canDelete) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to delete enquiry.",
      });
      return;
    }

    setDeleteItem(enquiry);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;

    setDeleteItem(null);
    setDeleteModalOpen(false);
  };

  const confirmDeleteEnquiry = async () => {
    if (!deleteItem) return;

    if (!canDelete) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to delete enquiry.",
      });
      return;
    }

    try {
      setDeleting(true);
      const id = deleteItem._id || deleteItem.id;

      await deleteEnquiry(id);
      closeDeleteModal();
      await fetchAllData();
    } catch (error) {
      showMessage({
        type: "error",
        title: "Delete Failed",
        message: getErrorMessage(error, "Failed to delete enquiry."),
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleChange = async (e) => {
    const { name, value } = e.target;

    if (name === "plotNo") {
      const selected = plots.find((plot) => plot.plotNo === value);
      const plotStatus = String(selected?.status || "")
        .trim()
        .toLowerCase();

      if (plotStatus === "sold") {
        showMessage({
          type: "error",
          title: "Plot Already Sold",
          message:
            "This plot is already sold. Please select another available plot.",
        });

        return;
      }

      if (plotStatus === "reserved") {
        showMessage({
          type: "error",
          title: "Plot Already Reserved",
          message:
            "This plot is already reserved by a pending booking. Please select another available plot.",
        });

        return;
      }
    }

    setFormError({
      title: "",
      message: "",
      fields: [],
    });

    const nextForm = {
      ...formData,
      [name]: value,
    };

    if (name === "visitDate" || name === "executive") {
      nextForm.visitTime = "";
    }

    setFormData(nextForm);

    if (
      (name === "visitDate" || name === "executive") &&
      nextForm.visitDate &&
      nextForm.executive
    ) {
      await fetchVisitAvailability(nextForm.visitDate, nextForm.executive);
    }
  };

  const validateForm = () => {
    const missingFields = [];

    if (!formData.name.trim()) missingFields.push("name");
    if (!formData.phone.trim()) missingFields.push("phone");
    if (!formData.city.trim()) missingFields.push("city");
    // if (!formData.plotNo.trim()) missingFields.push("plotNo");
    if (!formData.visitDate) missingFields.push("visitDate");
    if (!formData.executive) missingFields.push("executive");
    if (!formData.visitTime) missingFields.push("visitTime");

    if (missingFields.length > 0) {
      setFormError({
        title: "Required fields missing",
        message:
          "Please complete all required fields: name, phone, city, visit date, visit executive, and visit time.",
        fields: missingFields,
      });
      return false;
    }

    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(formData.phone.trim())) {
      setFormError({
        title: "Invalid phone number",
        message:
          "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.",
        fields: ["phone"],
      });
      return false;
    }

    if (formData.visitDate) {
      const today = getTodayInIndia();

      if (formData.visitDate < today) {
        setFormError({
          title: "Invalid visit date",
          message:
            "Old dates are not allowed. Please select today or future date in Indian time.",
          fields: ["visitDate"],
        });
        return false;
      }
    }

    if (isPastTimeForToday(formData.visitDate, formData.visitTime)) {
      setFormError({
        title: "Invalid Visit Time",
        message:
          "Selected time is already passed in Indian time. Please select a future time slot.",
        fields: ["visitTime"],
      });
      return false;
    }

    const plotStatus = String(selectedPlot?.status || "")
      .trim()
      .toLowerCase();

    if (plotStatus === "sold") {
      showMessage({
        type: "error",
        title: "Plot Already Sold",
        message:
          "This plot is already sold. Please select another available plot.",
      });
      return false;
    }

    if (plotStatus === "reserved") {
      showMessage({
        type: "error",
        title: "Plot Already Reserved",
        message:
          "This plot is already reserved by a pending booking. Please select another available plot.",
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (modalMode === "add" && !canAdd) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to add enquiry.",
      });
      return;
    }

    if (modalMode === "edit" && !canEdit) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to update enquiry.",
      });
      return;
    }

    const isValid = validateForm();

    if (!isValid) return;

    const selectedSlot = availabilitySlots.find(
      (slot) => slot.time === formData.visitTime,
    );

    if (selectedSlot?.status === "Busy") {
      setFormError({
        title: "Time Slot Busy",
        message:
          "Selected executive is already busy at this time. Please select another time or another executive.",
        fields: ["visitTime"],
      });
      return;
    }

    const selectedExecutive = visitExecutiveUsers.find(
      (user) => user.employeeId === formData.executive,
    );

    if (!selectedExecutive) {
      setFormError({
        title: "Invalid visit executive",
        message: "Please select a valid visit executive.",
        fields: ["executive"],
      });
      return;
    }

    const payload = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      city: formData.city.trim(),
      visitDate: formData.visitDate || "",
      visitTime: formData.visitTime || "",

      executive: selectedExecutive.employeeName || "",
      executiveEmployeeId: selectedExecutive.employeeId || "",
      executiveRoleUserId: selectedExecutive._id || selectedExecutive.id || "",

      assignedEmployee: {
        roleUserId: selectedExecutive._id || selectedExecutive.id,
        employeeId: selectedExecutive.employeeId,
        employeeName: selectedExecutive.employeeName,
        email: selectedExecutive.email || "",
        username: selectedExecutive.username || "",
        role: selectedExecutive.role || "",
      },

      source: "Admin",
      status: "Site Visit Booked",
    };

    try {
      setSaving(true);

      if (modalMode === "add") {
        await createEnquiry(payload);
      }

      if (modalMode === "edit" && selectedEnquiry) {
        const id = selectedEnquiry._id || selectedEnquiry.id;
        await updateEnquiry(id, payload);
      }

      closeModal();
      await fetchAllData();
    } catch (error) {
      showMessage({
        type: "error",
        title: "Enquiry Save Failed",
        message: getErrorMessage(error, "Enquiry save failed."),
      });
    } finally {
      setSaving(false);
    }
  };

  if (!canView) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-slate-600 shadow-sm">
        You don't have permission to view All Enquiries.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-slate-600 shadow-sm">
        Loading enquiries...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="w-full flex-1">
          <div className="flex min-h-[120px] w-full flex-col justify-center rounded-[2rem] bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#0C1B3A] p-8 text-white shadow-xl">
            <h2 className="mt-3 text-4xl font-bold tracking-tight">
              Manage enquiries, schedule visits, and track plot interest in one
              unified list.
            </h2>
          </div>
        </div>

        {canAdd && (
          <button
            onClick={openAddModal}
            className="rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-[#10264F]"
          >
            + Add Enquiry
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
            Telecaller Call Performance
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Enquiries handled by each telecaller / employee.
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
                  {item.enquiryCount}
                </p>

                <p className="text-xs text-slate-500">
                  Calls / enquiries handled
                </p>

                <p className="mt-2 text-xs font-semibold text-emerald-700">
                  {item.scheduledCount} visits scheduled
                </p>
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
                  placeholder="Search name, phone, city, executive, handled by, plot..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setPage(1);
                  }}
                  className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3">
                <Filter size={18} className="text-slate-400" />

                <select
                  value={cityFilter}
                  onChange={(e) => {
                    setCityFilter(e.target.value);
                    setPage(1);
                  }}
                  className="bg-transparent text-sm text-slate-700 outline-none"
                >
                  {cityOptions.map((city) => (
                    <option key={city} value={city}>
                      {city}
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
            currentCount={enquiryData.length}
            itemLabel="enquiries"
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
                <th className="rounded-l-2xl px-4 py-4 font-semibold">Name</th>
                <th className="px-4 py-4 font-semibold">Phone</th>
                <th className="px-4 py-4 font-semibold">City</th>
                <th className="px-4 py-4 font-semibold">Visit Date</th>
                <th className="px-4 py-4 font-semibold">Time</th>
                <th className="px-4 py-4 font-semibold">Executive</th>
                <th className="px-4 py-4 font-semibold">Handled By</th>
                <th className="px-4 py-4 font-semibold">Enquiry Status</th>
                <th className="rounded-r-2xl px-4 py-4 font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {enquiryData.length > 0 ? (
                enquiryData.map((enquiry, index) => (
                  <tr
                    key={enquiry._id || enquiry.id || index}
                    className="transition hover:bg-[#FBF8F2]"
                  >
                    <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                      {enquiry.name}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {enquiry.phone}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {enquiry.city || "-"}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {enquiry.visitDate
                        ? formatIndianDate(enquiry.visitDate)
                        : "Pending"}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {enquiry.visitTime
                        ? formatIndianTime(enquiry.visitTime)
                        : "Pending"}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      <div className="font-semibold">
                        {getAssignedEmployeeName(enquiry) || "-"}
                      </div>

                      {(getAssignedEmployeeId(enquiry) ||
                        getAssignedEmployeeRole(enquiry)) && (
                        <div className="mt-1 text-xs text-slate-500">
                          {getAssignedEmployeeRole(enquiry) || "Employee"}
                          {getAssignedEmployeeId(enquiry)
                            ? ` · ${getAssignedEmployeeId(enquiry)}`
                            : ""}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      <div className="font-semibold">
                        {getHandledByName(enquiry) || "-"}
                      </div>

                      {(getHandledByEmployeeId(enquiry) ||
                        getHandledByRole(enquiry)) && (
                        <div className="mt-1 text-xs text-slate-500">
                          {getHandledByRole(enquiry) || "Employee"}
                          {getHandledByEmployeeId(enquiry)
                            ? ` · ${getHandledByEmployeeId(enquiry)}`
                            : ""}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          statusClasses[enquiry.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {enquiry.status || "New"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {canView && (
                          <button
                            onClick={() => openViewModal(enquiry)}
                            className="inline-flex items-center gap-2 rounded-xl bg-sky-100 px-3 py-2 text-xs font-semibold text-sky-700"
                          >
                            <Eye size={14} />
                            View
                          </button>
                        )}

                        {canEdit && (
                          <button
                            onClick={() => openEditModal(enquiry)}
                            className="inline-flex items-center gap-2 rounded-xl bg-violet-100 px-3 py-2 text-xs font-semibold text-violet-700"
                          >
                            <SquarePen size={14} />
                            Edit
                          </button>
                        )}

                        {canDelete && (
                          <button
                            onClick={() => openDeleteModal(enquiry)}
                            className="inline-flex items-center gap-2 rounded-xl bg-red-100 px-3 py-2 text-xs font-semibold text-red-700"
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
                    No enquiries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-3xl rounded-3xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-slate-900">
                {modalMode === "add" && "Add Enquiry"}
                {modalMode === "edit" && "Edit Enquiry"}
                {modalMode === "view" && "View Enquiry"}
              </h3>

              <button
                onClick={closeModal}
                className="rounded-xl px-3 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
              {formError.message && (
                <div className="md:col-span-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                      <AlertTriangle size={18} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-red-700">
                        {formError.title}
                      </p>
                      <p className="mt-1 text-sm font-medium text-red-600">
                        {formError.message}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={modalMode === "view"}
                  className={fieldClass("name")}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Phone
                </label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={modalMode === "view"}
                  className={fieldClass("phone")}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  disabled={modalMode === "view"}
                  className={fieldClass("city")}
                />
              </div>

              {/* <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Select Plot Interest
                </label>
                <select
                  name="plotNo"
                  value={formData.plotNo}
                  onChange={handleChange}
                  disabled={modalMode === "view"}
                  className={fieldClass("plotNo")}
                >
                  <option value="">Select Plot</option>

                  {plots
                    .filter((plot) => {
                      const isCurrentSelectedPlot =
                        plot.plotNo === formData.plotNo;

                      const plotStatus = String(plot.status || "")
                        .trim()
                        .toLowerCase();

                      return (
                        plotStatus === "available" || isCurrentSelectedPlot
                      );
                    })
                    .map((plot) => (
                      <option
                        key={plot._id || plot.id}
                        value={plot.plotNo}
                        disabled={
                          String(plot.status || "")
                            .trim()
                            .toLowerCase() !== "available"
                        }
                      >
                        {plot.plotNo} - {plot.size} Sq Yards - {plot.status}
                      </option>
                    ))}
                </select>
              </div> */}

              {/* <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Selected Plot Size
                </label>
                <input
                  type="text"
                  value={
                    selectedPlot
                      ? `${selectedPlot.size} Sq Yards`
                      : "Select plot first"
                  }
                  disabled
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
                />
              </div> */}

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Scheduled Visit Date
                </label>
                <input
                  type="date"
                  name="visitDate"
                  value={formData.visitDate}
                  onChange={handleChange}
                  min={getTodayInIndia()}
                  disabled={modalMode === "view"}
                  className={fieldClass("visitDate")}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Visit Executive
                </label>
                <select
                  name="executive"
                  value={formData.executive}
                  onChange={handleChange}
                  disabled={modalMode === "view" || !formData.visitDate}
                  className={fieldClass("executive")}
                >
                  <option value="">
                    {!formData.visitDate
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
                  Time
                </label>
                <select
                  name="visitTime"
                  value={formData.visitTime}
                  onChange={handleChange}
                  disabled={
                    modalMode === "view" ||
                    !formData.visitDate ||
                    !formData.executive ||
                    availabilityLoading
                  }
                  className={fieldClass("visitTime")}
                >
                  <option value="">
                    {!formData.visitDate
                      ? "Select visit date first"
                      : !formData.executive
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

              <div className="flex justify-end gap-3 pt-2 md:col-span-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-2xl border border-slate-200 px-5 py-3 font-semibold text-slate-700"
                >
                  Close
                </button>

                {modalMode !== "view" && (
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white transition hover:bg-[#10264F] disabled:bg-slate-400"
                  >
                    {saving
                      ? "Saving..."
                      : modalMode === "add"
                        ? "Save Enquiry"
                        : "Update Enquiry"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                  <AlertTriangle size={28} />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Delete Enquiry?
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    This action cannot be undone.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDeleteModal}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-600">
                Are you sure you want to delete{" "}
                <span className="font-bold text-slate-900">
                  {deleteItem?.name || "this enquiry"}
                </span>
                ?
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleting}
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteEnquiry}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                <Trash2 size={16} />
                {deleting ? "Deleting..." : "Delete Enquiry"}
              </button>
            </div>
          </div>
        </div>
      )}

      {messageModal.open && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                    messageModal.type === "success"
                      ? "bg-emerald-100 text-emerald-600"
                      : "bg-red-100 text-red-600"
                  }`}
                >
                  <AlertTriangle size={28} />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    {messageModal.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {messageModal.message}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeMessage}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={closeMessage}
                className="rounded-2xl bg-[#0C1B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#10264F]"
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

export default AllEnquiries;
