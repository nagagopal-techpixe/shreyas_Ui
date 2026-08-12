import React, { useCallback, useEffect, useMemo, useState } from "react";
import usePagePermission from "../../hooks/usePagePermission";

import { listenAutoRefresh } from "../../utils/autoRefresh";

import { getRoleUsers } from "../../api/roleUserApi";
import { getPlots } from "../../api/plotApi";
import TablePagination from "../../components/TablePagination";

import {
  getSiteVisits,
  createSiteVisit,
  updateSiteVisit,
  deleteSiteVisit,
  completeSiteVisit,
} from "../../api/siteVisitApi";

import {
  createCustomer,
  checkCustomerBySiteVisit,
} from "../../api/customerApi";

import {
  CalendarDays,
  Search,
  Filter,
  Clock3,
  CircleCheckBig,
  UserRound,
  Eye,
  SquarePen,
  Trash2,
  AlertTriangle,
  X,
  Ban,
  CircleDollarSign,
} from "lucide-react";

const statusClasses = {
  Scheduled: "bg-amber-100 text-amber-700",
  Completed: "bg-emerald-100 text-emerald-700",
  Cancelled: "bg-red-100 text-red-700",
};

const emptyForm = {
  name: "",
  phone: "",
  date: "",
  time: "",
  executive: "",
  status: "Scheduled",
  plotNo: "",
};

const normalizeText = (value = "") =>
  String(value || "")
    .trim()
    .toLowerCase();

const getPlotNumber = (plotNo = "") => {
  const match = String(plotNo).match(/\d+/);

  return match ? Number(match[0]) : Number.MAX_SAFE_INTEGER;
};

const formatPlotNo = (plotNo = "") => {
  const value = String(plotNo || "").trim();

  if (!value) return "Plot";

  if (/^plot[\s#-]*/i.test(value)) {
    return value;
  }

  return `Plot ${value}`;
};

const isGeneralEnquiryVisit = (visit) => {
  const plotNo = normalizeText(visit?.plotNo);

  return (
    !plotNo ||
    plotNo === "general enquiry" ||
    plotNo === "general inquiry" ||
    plotNo === "no plot" ||
    plotNo === "no plot selected"
  );
};

const findPlotByNo = (plotList = [], plotNo = "") => {
  const normalizedPlotNo = normalizeText(plotNo);

  if (!normalizedPlotNo) return null;

  return (
    plotList.find((plot) => normalizeText(plot.plotNo) === normalizedPlotNo) ||
    null
  );
};

const getStoredValue = (...keys) => {
  for (const key of keys) {
    const value = localStorage.getItem(key);
    if (value) return value;
  }

  return "";
};

const getStoredAdminRole = () => {
  return getStoredValue("socadmin_adminRole", "adminRole", "role", "userRole");
};

const getStoredEmployeeId = () => {
  return getStoredValue(
    "socadmin_employeeId",
    "socadmin_roleUserId",
    "employeeId",
    "adminEmployeeId",
    "roleUserEmployeeId",
    "roleUserId",
  );
};

const getVisitExecutiveName = (visit) => {
  return visit.assignedEmployee?.employeeName || visit.executive || "";
};

const getVisitExecutiveId = (visit) => {
  return visit.assignedEmployee?.employeeId || visit.employeeId || "";
};

const getVisitExecutiveRole = (visit) => {
  return visit.assignedEmployee?.role || visit.employeeRole || "";
};

const getScheduledByName = (visit) => {
  return visit.scheduledByEmployee?.employeeName || visit.scheduledBy || "";
};

const getScheduledByEmployeeId = (visit) => {
  return (
    visit.scheduledByEmployee?.employeeId || visit.scheduledByEmployeeId || ""
  );
};

const getScheduledByRole = (visit) => {
  return visit.scheduledByEmployee?.role || visit.scheduledByRole || "";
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

  if (Array.isArray(result?.data?.plots)) {
    return result.data.plots;
  }

  if (Array.isArray(result?.data?.siteVisits)) {
    return result.data.siteVisits;
  }

  if (Array.isArray(result?.data?.roleUsers)) {
    return result.data.roleUsers;
  }

  if (Array.isArray(result?.data?.users)) {
    return result.data.users;
  }

  if (Array.isArray(result?.data?.data)) {
    return result.data.data;
  }

  if (Array.isArray(result?.data)) {
    return result.data;
  }

  if (Array.isArray(result?.plots)) return result.plots;
  if (Array.isArray(result?.siteVisits)) return result.siteVisits;
  if (Array.isArray(result?.roleUsers)) return result.roleUsers;
  if (Array.isArray(result?.users)) return result.users;

  return [];
};

const normalizeVisit = (item, index) => ({
  id: item._id || item.id || index + 1,
  _id: item._id,
  leadId: item.leadId || "",

  name: item.name || "",
  phone: item.phone || "",
  city: item.city || "",
  date: item.date || "",
  time: item.time || "",

  executive: item.assignedEmployee?.employeeName || item.executive || "",
  assignedEmployee: item.assignedEmployee || null,
  employeeId:
    item.assignedEmployee?.employeeId || item.executiveEmployeeId || "",
  employeeRole: item.assignedEmployee?.role || "",
  employeeEmail: item.assignedEmployee?.email || "",

  scheduledByEmployee: item.scheduledByEmployee || null,
  scheduledBy: item.scheduledByEmployee?.employeeName || item.scheduledBy || "",
  scheduledByEmployeeId:
    item.scheduledByEmployee?.employeeId || item.scheduledByEmployeeId || "",
  scheduledByRole: item.scheduledByEmployee?.role || item.scheduledByRole || "",

  status: item.status || "Scheduled",
  plotNo: item.plotNo || "",
  plotSize: item.plotSize || "",
  projectAdmin: item.projectAdmin || "",
  salesManager: item.salesManager || "",
  salesExecutive: item.salesExecutive || "",
  workflowStage: item.workflowStage || "",
});

const SiteVisitList = () => {
  const { canView, canAdd, canEdit, canDelete } =
    usePagePermission("Site Visits");

  const loggedInRole = getStoredAdminRole();
  const loggedInEmployeeId = getStoredEmployeeId();

  const canManageVisitExecutive = [
    "admin",
    "super admin",
    "project admin",
  ].includes(normalizeText(loggedInRole));

  const [executiveUsers, setExecutiveUsers] = useState([]);
  const [plots, setPlots] = useState([]);
  const [visitData, setVisitData] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [executiveFilter, setExecutiveFilter] = useState("All Executives");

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
    totalVisits: 0,
    scheduledVisits: 0,
    completedVisits: 0,
    cancelledVisits: 0,
    executivesAssigned: 0,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [convertModalOpen, setConvertModalOpen] = useState(false);
  const [convertVisit, setConvertVisit] = useState(null);
  const [convertSaving, setConvertSaving] = useState(false);
  const [convertForm, setConvertForm] = useState({
    plotId: "",
    paymentStatus: "Pending",
    panCard: "",
    aadhaarCard: "",
  });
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

  const closeMessage = () => {
    setMessageModal({
      open: false,
      type: "error",
      title: "",
      message: "",
    });
  };

  const fetchVisits = useCallback(async () => {
    if (!canView) return;

    try {
      setLoading(true);

      const result = await getSiteVisits({
        page,
        limit,
        search: searchTerm,
        status: statusFilter,
        executive: executiveFilter,
      });

      const data = Array.isArray(result?.data?.siteVisits)
        ? result.data.siteVisits
        : Array.isArray(result?.siteVisits)
          ? result.siteVisits
          : normalizeArray(result);

      setVisitData(data.map(normalizeVisit));

      if (result?.data?.pagination) {
        setPagination(result.data.pagination);
      }

      if (result?.data?.summary) {
        setSummary(result.data.summary);
      }
    } catch (error) {
      console.error("Fetch site visits error:", error);
      setVisitData([]);

      showMessage({
        type: "error",
        title: "Load Failed",
        message: getErrorMessage(error, "Failed to load site visits."),
      });
    } finally {
      setLoading(false);
    }
  }, [
    canView,
    page,
    limit,
    searchTerm,
    statusFilter,
    executiveFilter,
    showMessage,
  ]);

  const fetchExecutiveUsers = useCallback(async () => {
    try {
      const result = await getRoleUsers();
      const data = normalizeArray(result);

      const hasPageAccess = (user, pageName) => {
        const roleName = normalizeText(user.role);
        const accessSource =
          user.accessList || user.access || user.permissions || [];

        const accessList = Array.isArray(accessSource)
          ? accessSource
              .map((item) =>
                typeof item === "string"
                  ? normalizeText(item)
                  : normalizeText(item.page || item.accessName || item.name),
              )
              .filter(Boolean)
          : String(accessSource || "")
              .split(",")
              .map(normalizeText)
              .filter(Boolean);

        return (
          roleName === "project admin" ||
          roleName === "super admin" ||
          roleName === "admin" ||
          accessList.includes(normalizeText(pageName))
        );
      };

      const activeUsers = data.filter(
        (user) => user.isActive !== false && hasPageAccess(user, "Site Visits"),
      );

      setExecutiveUsers(activeUsers);
    } catch (error) {
      console.error("Fetch executives error:", error);
      setExecutiveUsers([]);
    }
  }, []);

  const fetchPlots = useCallback(async () => {
    try {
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

      console.log("Fetched plots:", data);
      console.log(
        "Available plots:",
        data.filter((plot) => normalizeText(plot.status) === "available"),
      );
    } catch (error) {
      console.error("Fetch plots error:", error);
      setPlots([]);

      showMessage({
        type: "error",
        title: "Plots Load Failed",
        message: getErrorMessage(error, "Failed to load plots."),
      });
    }
  }, [showMessage]);

  const availablePlots = useMemo(() => {
    return [...plots]
      .filter((plot) => normalizeText(plot.status) === "available")
      .sort((firstPlot, secondPlot) => {
        const firstNumber = getPlotNumber(firstPlot.plotNo);
        const secondNumber = getPlotNumber(secondPlot.plotNo);

        if (firstNumber !== secondNumber) {
          return firstNumber - secondNumber;
        }

        return String(firstPlot.plotNo || "").localeCompare(
          String(secondPlot.plotNo || ""),
          undefined,
          {
            numeric: true,
            sensitivity: "base",
          },
        );
      });
  }, [plots]);

  const fetchAllData = useCallback(async () => {
    if (!canView) return;

    await Promise.all([fetchVisits(), fetchExecutiveUsers(), fetchPlots()]);
  }, [canView, fetchVisits, fetchExecutiveUsers, fetchPlots]);

  useEffect(() => {
    if (!canView) return undefined;

    return listenAutoRefresh(() => {
      fetchVisits();
      fetchExecutiveUsers();
      fetchPlots();
    });
  }, [canView, fetchVisits, fetchExecutiveUsers, fetchPlots]);

  useEffect(() => {
    if (!canView) return undefined;

    const timer = window.setTimeout(() => {
      fetchVisits();
    }, 400);

    return () => window.clearTimeout(timer);
  }, [canView, fetchVisits]);

  useEffect(() => {
    if (!canView) return;

    return listenAutoRefresh(() => {
      fetchVisits();
      fetchExecutiveUsers();
      fetchPlots();
    });
  }, [canView, fetchVisits, fetchExecutiveUsers, fetchPlots]);

  const executiveOptions = useMemo(
    () => [
      "All Executives",
      ...new Set(visitData.map(getVisitExecutiveName).filter(Boolean)),
    ],
    [visitData],
  );

  const visitExecutivePerformance = useMemo(() => {
    const performanceMap = {};

    visitData.forEach((visit) => {
      const employeeName = getVisitExecutiveName(visit);
      const employeeId = getVisitExecutiveId(visit);
      const role = getVisitExecutiveRole(visit);

      if (!employeeName && !employeeId) return;

      const key = employeeId || employeeName;

      if (!performanceMap[key]) {
        performanceMap[key] = {
          employeeName: employeeName || "Employee",
          employeeId,
          role: role || "Employee",
          totalVisits: 0,
          scheduledVisits: 0,
          completedVisits: 0,
        };
      }

      performanceMap[key].totalVisits += 1;

      if (visit.status === "Scheduled") {
        performanceMap[key].scheduledVisits += 1;
      }

      if (visit.status === "Completed") {
        performanceMap[key].completedVisits += 1;
      }
    });

    return Object.values(performanceMap).sort(
      (a, b) => b.totalVisits - a.totalVisits,
    );
  }, [visitData]);

  const scheduledByPerformance = useMemo(() => {
    const performanceMap = {};

    visitData.forEach((visit) => {
      const employeeName = getScheduledByName(visit);
      const employeeId = getScheduledByEmployeeId(visit);
      const role = getScheduledByRole(visit);

      if (!employeeName && !employeeId) return;

      const key = employeeId || employeeName;

      if (!performanceMap[key]) {
        performanceMap[key] = {
          employeeName: employeeName || "Employee",
          employeeId,
          role: role || "Employee",
          totalScheduled: 0,
        };
      }

      performanceMap[key].totalScheduled += 1;
    });

    return Object.values(performanceMap).sort(
      (a, b) => b.totalScheduled - a.totalScheduled,
    );
  }, [visitData]);

  const summaryCards = [
    {
      id: 1,
      title: "Total Visits",
      value: summary.totalVisits,
      subtitle: "All visit bookings",
      icon: CalendarDays,
      iconWrap: "bg-[#0C1B3A]/10 text-[#0C1B3A]",
    },
    {
      id: 2,
      title: "Scheduled Visits",
      value: summary.scheduledVisits,
      subtitle: "Upcoming visits",
      icon: Clock3,
      iconWrap: "bg-amber-100 text-amber-700",
    },
    {
      id: 3,
      title: "Completed Visits",
      value: summary.completedVisits,
      subtitle: "Finished visits",
      icon: CircleCheckBig,
      iconWrap: "bg-emerald-100 text-emerald-700",
    },
    {
      id: 4,
      title: "Cancelled Visits",
      value: summary.cancelledVisits,
      subtitle: "Cancelled records",
      icon: Ban,
      iconWrap: "bg-red-100 text-red-700",
    },
    {
      id: 5,
      title: "Executives Assigned",
      value: summary.executivesAssigned,
      subtitle: "Visit coordinators",
      icon: UserRound,
      iconWrap: "bg-violet-100 text-violet-700",
    },
  ];

  const resetForm = () => {
    setFormData(emptyForm);
    setSelectedVisit(null);
  };

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    resetForm();
  };

  const openAddModal = () => {
    if (!canAdd) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to add site visit.",
      });
      return;
    }

    resetForm();

    setFormData({
      ...emptyForm,
      executive: canManageVisitExecutive ? "" : loggedInEmployeeId,
      status: "Scheduled",
    });

    setModalMode("add");
    setIsModalOpen(true);
  };

  const setVisitToForm = (visit) => {
    setSelectedVisit(visit);

    setFormData({
      name: visit.name || "",
      phone: visit.phone || "",
      date: visit.date || "",
      time: visit.time || "",
      executive:
        getVisitExecutiveId(visit) ||
        visit.employeeId ||
        loggedInEmployeeId ||
        "",
      status: visit.status || "Scheduled",
      plotNo: visit.plotNo || "",
    });
  };

  const openViewModal = (visit) => {
    if (!canView) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to view site visit.",
      });
      return;
    }

    setVisitToForm(visit);
    setModalMode("view");
    setIsModalOpen(true);
  };

  const handleMarkVisited = async (visit) => {
    if (!canEdit) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to update site visit.",
      });
      return;
    }

    try {
      const id = visit._id || visit.id;

      await completeSiteVisit(id);
      await fetchAllData();

      showMessage({
        type: "success",
        title: "Visit Completed",
        message: "Site visit marked as completed successfully.",
      });
    } catch (error) {
      showMessage({
        type: "error",
        title: "Update Failed",
        message: getErrorMessage(
          error,
          "Failed to mark site visit as completed.",
        ),
      });
    }
  };

  const openEditModal = (visit) => {
    if (!canEdit) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to edit site visit.",
      });
      return;
    }

    setVisitToForm(visit);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const openDeleteModal = (visit) => {
    if (!canDelete) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to delete site visit.",
      });
      return;
    }

    setDeleteItem(visit);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;

    setDeleteItem(null);
    setDeleteModalOpen(false);
  };

  const confirmDeleteVisit = async () => {
    if (!deleteItem) return;

    if (!canDelete) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to delete site visit.",
      });
      return;
    }

    try {
      setDeleting(true);

      const id = deleteItem._id || deleteItem.id;

      await deleteSiteVisit(id);
      closeDeleteModal();
      await fetchVisits();
    } catch (error) {
      showMessage({
        type: "error",
        title: "Delete Failed",
        message: getErrorMessage(error, "Failed to delete site visit."),
      });
    } finally {
      setDeleting(false);
    }
  };

  const openConvertModal = async (visit) => {
    if (!canAdd) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to create customer booking.",
      });
      return;
    }

    if (visit.status !== "Completed") {
  showMessage({
    type: "error",
    title: "Visit Not Completed",
    message:
      "Please mark the site visit as visited before converting to customer.",
  });
  return;
}

const siteVisitId =
  visit._id || (typeof visit.id === "string" ? visit.id : "");

if (!siteVisitId) {
  showMessage({
    type: "error",
    title: "Site Visit Not Found",
    message: "A valid site visit ID was not found.",
  });
  return;
}

/*
 * Always check duplicate customer first.
 * Do this before checking whether the visit plot is sold or reserved.
 */
try {
  const result = await checkCustomerBySiteVisit(siteVisitId);

  const checkData = result?.data || result;
  const existingCustomer = checkData?.customer;

  if (checkData?.exists) {
    const bookingDetails = [
      existingCustomer?.bookedPlot,
      existingCustomer?.plotSize,
      existingCustomer?.paymentStatus
        ? `${existingCustomer.paymentStatus} payment`
        : "",
    ]
      .filter(Boolean)
      .join(" - ");

    showMessage({
      type: "error",
      title: "Customer Already Created",
      message: bookingDetails
        ? `Customer booking already created for this site visit: ${bookingDetails}.`
        : "Customer booking already created for this site visit.",
    });

    return;
  }
} catch (error) {
  console.error("Customer booking verification failed:", error);

  showMessage({
    type: "error",
    title: "Verification Failed",
    message: getErrorMessage(
      error,
      "Unable to verify whether this site visit was already converted."
    ),
  });

  return;
}

let latestPlots = plots;

    try {
      const result = await getPlots({
        page: 1,
        limit: 500,
        search: "",
        status: "",
        facing: "",
        _t: Date.now(),
      });

      latestPlots = Array.isArray(result?.data?.plots)
        ? result.data.plots
        : Array.isArray(result?.plots)
          ? result.plots
          : normalizeArray(result);

      setPlots(latestPlots);
    } catch (error) {
      console.error("Refresh plots before conversion failed:", error);

      showMessage({
        type: "error",
        title: "Plots Load Failed",
        message: getErrorMessage(
          error,
          "Unable to load the latest plot availability.",
        ),
      });

      return;
    }

    const isGeneralEnquiry = isGeneralEnquiryVisit(visit);

    let preselectedPlotId = "";

    /*
     * Selected Plot visit:
     * validate and automatically use the visit's existing plot.
     */
    if (!isGeneralEnquiry) {
      const visitPlot = findPlotByNo(latestPlots, visit.plotNo);

      if (!visitPlot) {
        showMessage({
          type: "error",
          title: "Plot Not Found",
          message: "The plot selected during the site visit was not found.",
        });
        return;
      }

      const visitPlotStatus = normalizeText(visitPlot.status);

      if (visitPlotStatus !== "available") {
        showMessage({
          type: "error",
          title:
            visitPlotStatus === "reserved"
              ? "Plot Already Reserved"
              : visitPlotStatus === "sold"
                ? "Plot Already Sold"
                : "Plot Not Available",
          message:
            "The plot selected during the site visit is no longer available.",
        });
        return;
      }

      preselectedPlotId = String(visitPlot._id || visitPlot.id);
    }

    setConvertVisit(visit);

    setConvertForm({
      plotId: preselectedPlotId,
      paymentStatus: "Pending",
      panCard: "",
      aadhaarCard: "",
    });

    setConvertModalOpen(true);
  };

  const closeConvertModal = () => {
    if (convertSaving) return;

    setConvertVisit(null);

    setConvertForm({
      plotId: "",
      paymentStatus: "Pending",
      panCard: "",
      aadhaarCard: "",
    });

    setConvertModalOpen(false);
  };

  const handleConvertFormChange = (e) => {
    const { name, value } = e.target;

    setConvertForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const confirmConvertCustomer = async () => {
    if (!convertVisit || convertSaving) return;

    if (!canAdd) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to create customer booking.",
      });
      return;
    }

    const isGeneralEnquiry = isGeneralEnquiryVisit(convertVisit);

    let selectedPlot = null;

    if (isGeneralEnquiry) {
      if (!convertForm.plotId) {
        showMessage({
          type: "error",
          title: "Plot Required",
          message:
            "Please select an available plot before creating the customer.",
        });
        return;
      }

      selectedPlot =
        plots.find(
          (plot) => String(plot._id || plot.id) === String(convertForm.plotId),
        ) || null;
    } else {
      selectedPlot = findPlotByNo(plots, convertVisit.plotNo);
    }

    if (!selectedPlot) {
      showMessage({
        type: "error",
        title: "Plot Not Found",
        message:
          "The selected plot could not be found. Please refresh and try again.",
      });
      return;
    }

    const selectedPlotStatus = normalizeText(selectedPlot.status);

    if (selectedPlotStatus !== "available") {
      showMessage({
        type: "error",
        title:
          selectedPlotStatus === "reserved"
            ? "Plot Already Reserved"
            : selectedPlotStatus === "sold"
              ? "Plot Already Sold"
              : "Plot Not Available",
        message:
          "This plot is no longer available. Please select another available plot.",
      });

      await fetchPlots();
      return;
    }

    const payload = {
      siteVisitId: convertVisit._id || convertVisit.id,
      name: convertVisit.name?.trim() || "",
      phone: convertVisit.phone?.trim() || "",
      plotId: selectedPlot._id || selectedPlot.id,
      bookedPlot: selectedPlot.plotNo,
      plotSize: selectedPlot.size ? `${selectedPlot.size} Sq Yards` : "",
      paymentStatus: convertForm.paymentStatus,
      panCard: convertForm.panCard.trim(),
      aadhaarCard: convertForm.aadhaarCard.trim(),
    };

    try {
      setConvertSaving(true);

      await createCustomer(payload);

      setConvertVisit(null);

      setConvertForm({
        plotId: "",
        paymentStatus: "Pending",
        panCard: "",
        aadhaarCard: "",
      });

      setConvertModalOpen(false);

      await fetchAllData();

      showMessage({
        type: "success",
        title: "Customer Created",
        message: "Site visit converted to customer booking successfully.",
      });
    } catch (error) {
      showMessage({
        type: "error",
        title: "Convert Failed",
        message: getErrorMessage(
          error,
          "Failed to convert site visit to customer.",
        ),
      });
    } finally {
      setConvertSaving(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  const handleExecutiveFilterChange = (e) => {
    setExecutiveFilter(e.target.value);
    setPage(1);
  };

  const handleLimitChange = (value) => {
    setLimit(value);
    setPage(1);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "plotNo") {
      const selectedPlot = plots.find((plot) => plot.plotNo === value);
      const plotStatus = normalizeText(selectedPlot?.status);

      const isCurrentVisitPlot =
        modalMode === "edit" && selectedVisit?.plotNo === value;

      if (
        !isCurrentVisitPlot &&
        (plotStatus === "sold" || plotStatus === "reserved")
      ) {
        showMessage({
          type: "error",
          title:
            plotStatus === "sold"
              ? "Plot Already Sold"
              : "Plot Already Reserved",
          message:
            plotStatus === "sold"
              ? "This plot is already sold. Please select another available plot."
              : "This plot is already reserved by a pending customer booking. Please select another available plot.",
        });

        return;
      }
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (
      !formData.name.trim() ||
      !formData.phone.trim() ||
      !formData.date.trim() ||
      !formData.time.trim() ||
      !formData.executive.trim() ||
      !formData.status.trim() ||
      !formData.plotNo.trim()
    ) {
      showMessage({
        type: "error",
        title: "Required Fields Missing",
        message:
          "Please fill name, phone, visit date, visit time, visit executive, status and plot.",
      });
      return false;
    }

    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(formData.phone.trim())) {
      showMessage({
        type: "error",
        title: "Invalid Phone Number",
        message:
          "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.",
      });
      return false;
    }

    const allowedStatuses = ["Scheduled", "Completed", "Cancelled"];

    if (!allowedStatuses.includes(formData.status)) {
      showMessage({
        type: "error",
        title: "Invalid Status",
        message: "Please select Scheduled, Completed, or Cancelled only.",
      });
      return false;
    }

    const today = new Date().toISOString().split("T")[0];

    if (formData.date < today && modalMode === "add") {
      showMessage({
        type: "error",
        title: "Invalid Visit Date",
        message:
          "Old dates are not allowed. Please select today or future date.",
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
        message: "You don't have permission to add site visit.",
      });
      return;
    }

    if (modalMode === "edit" && !canEdit) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to update site visit.",
      });
      return;
    }

    if (!validateForm()) return;

    const selectedPlot = plots.find((plot) => plot.plotNo === formData.plotNo);

    if (!selectedPlot) {
      showMessage({
        type: "error",
        title: "Plot Not Found",
        message: "Selected plot was not found. Please choose another plot.",
      });
      return;
    }

    const selectedPlotStatus = normalizeText(selectedPlot.status);

    const isCurrentVisitPlot =
      modalMode === "edit" && selectedVisit?.plotNo === formData.plotNo;

    if (
      !isCurrentVisitPlot &&
      (selectedPlotStatus === "sold" || selectedPlotStatus === "reserved")
    ) {
      showMessage({
        type: "error",
        title:
          selectedPlotStatus === "sold"
            ? "Plot Already Sold"
            : "Plot Already Reserved",
        message:
          selectedPlotStatus === "sold"
            ? "This plot is already sold. You cannot update this site visit with a sold plot."
            : "This plot is already reserved by a pending customer booking. You cannot update this site visit with a reserved plot.",
      });
      return;
    }

    const selectedExecutive = executiveUsers.find(
      (item) => item.employeeId === formData.executive,
    );

    if (!selectedExecutive) {
      showMessage({
        type: "error",
        title: "Invalid Visit Executive",
        message: "Please select a valid visit executive.",
      });
      return;
    }

    const payload = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      date: formData.date.trim(),
      time: formData.time.trim(),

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

      status: formData.status || "Scheduled",
      plotNo: formData.plotNo.trim(),
      plotSize: selectedPlot ? `${selectedPlot.size} Sq Yards` : "",
    };

    try {
      setSaving(true);

      if (modalMode === "add") {
        await createSiteVisit(payload);
      }

      if (modalMode === "edit" && selectedVisit) {
        const id = selectedVisit._id || selectedVisit.id;
        await updateSiteVisit(id, payload);
      }

      closeModal();
      await fetchAllData();
    } catch (error) {
      showMessage({
        type: "error",
        title: "Site Visit Save Failed",
        message: getErrorMessage(
          error,
          "Failed to save site visit. Please try again.",
        ),
      });
    } finally {
      setSaving(false);
    }
  };

  const convertVisitIsGeneralEnquiry = isGeneralEnquiryVisit(convertVisit);

  const convertVisitPlot = convertVisitIsGeneralEnquiry
    ? null
    : findPlotByNo(plots, convertVisit?.plotNo);

  if (!canView) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-slate-600 shadow-sm">
        You don't have permission to view Site Visits.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-slate-600 shadow-sm">
        Loading site visits...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="w-full flex-1">
          <div className="flex min-h-[120px] w-full flex-col justify-center rounded-[2rem] bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#0C1B3A] p-8 text-white shadow-xl">
            <h2 className="mt-3 text-4xl font-bold tracking-tight">
              Manage completed visits, visitor details, plot interest, and
              assigned visit executives.
            </h2>
          </div>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={openAddModal}
            className="rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-[#10264F]"
          >
            + Add Visit
          </button>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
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

      {/* {visitExecutivePerformance.length > 0 && (
        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold text-[#0C1B3A]">
            Visit Executive Performance
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Site visits assigned and completed by each employee.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {visitExecutivePerformance.map((item) => (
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
                  {item.totalVisits}
                </p>

                <p className="text-xs text-slate-500">Total assigned visits</p>

                <p className="mt-2 text-xs font-semibold text-emerald-700">
                  {item.completedVisits} completed
                </p>

                <p className="mt-1 text-xs font-semibold text-amber-700">
                  {item.scheduledVisits} scheduled
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {scheduledByPerformance.length > 0 && (
        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold text-[#0C1B3A]">
            Telecaller Schedule Performance
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Visit schedules created by each telecaller / employee.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {scheduledByPerformance.map((item) => (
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
                  {item.totalScheduled}
                </p>

                <p className="text-xs text-slate-500">Visits scheduled</p>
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
                  placeholder="Search visitor, phone, plot, executive, scheduled by..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="flex items-center gap-2 rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3">
                <Filter size={16} className="text-slate-400" />

                <select
                  value={statusFilter}
                  onChange={handleStatusFilterChange}
                  className="bg-transparent text-sm text-slate-700 outline-none"
                >
                  <option value="All Status">All Status</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3">
                <select
                  value={executiveFilter}
                  onChange={handleExecutiveFilterChange}
                  className="bg-transparent text-sm text-slate-700 outline-none"
                >
                  {executiveOptions.map((executive) => (
                    <option key={executive} value={executive}>
                      {executive}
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
            currentCount={visitData.length}
            itemLabel="visits"
            hasPrevPage={pagination.hasPrevPage}
            hasNextPage={pagination.hasNextPage}
            onPageChange={setPage}
            onLimitChange={handleLimitChange}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1450px] text-left">
            <thead>
              <tr className="bg-[#F8F5EF] text-sm text-slate-500">
                <th className="rounded-l-2xl px-4 py-4 font-semibold">ID</th>
                <th className="px-4 py-4 font-semibold">Visitor</th>
                <th className="px-4 py-4 font-semibold">Phone</th>
                <th className="px-4 py-4 font-semibold">Date</th>
                <th className="px-4 py-4 font-semibold">Time</th>
                <th className="px-4 py-4 font-semibold">Visit Executive</th>
                <th className="px-4 py-4 font-semibold">Scheduled By</th>
                <th className="px-4 py-4 font-semibold">Status</th>
                <th className="rounded-r-2xl px-4 py-4 font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {visitData.length > 0 ? (
                visitData.map((visit, index) => (
                  <tr
                    key={visit._id || visit.id || index}
                    className="transition hover:bg-[#FBF8F2]"
                  >
                    <td className="px-4 py-4 text-sm font-medium text-slate-700">
                      #{(pagination.page - 1) * pagination.limit + index + 1}
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                      {visit.name || "-"}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {visit.phone || "-"}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {visit.date || "-"}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {visit.time || "-"}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      <div className="font-semibold">
                        {getVisitExecutiveName(visit) || "-"}
                      </div>

                      {(getVisitExecutiveId(visit) ||
                        getVisitExecutiveRole(visit)) && (
                        <div className="mt-1 text-xs text-slate-500">
                          {getVisitExecutiveRole(visit) || "Employee"}
                          {getVisitExecutiveId(visit)
                            ? ` · ${getVisitExecutiveId(visit)}`
                            : ""}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      <div className="font-semibold">
                        {getScheduledByName(visit) || "-"}
                      </div>

                      {(getScheduledByEmployeeId(visit) ||
                        getScheduledByRole(visit)) && (
                        <div className="mt-1 text-xs text-slate-500">
                          {getScheduledByRole(visit) || "Employee"}
                          {getScheduledByEmployeeId(visit)
                            ? ` · ${getScheduledByEmployeeId(visit)}`
                            : ""}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          statusClasses[visit.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {visit.status || "Scheduled"}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {canView && (
                          <button
                            type="button"
                            onClick={() => openViewModal(visit)}
                            className="inline-flex items-center gap-2 rounded-xl bg-sky-100 px-3 py-2 text-xs font-semibold text-sky-700"
                          >
                            <Eye size={14} />
                            View
                          </button>
                        )}

                        {canEdit && visit.status === "Scheduled" && (
                          <button
                            type="button"
                            onClick={() => handleMarkVisited(visit)}
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-700"
                          >
                            <CircleCheckBig size={14} />
                            Visited
                          </button>
                        )}

                        {canAdd && visit.status === "Completed" && (
                          <button
                            type="button"
                            onClick={() => openConvertModal(visit)}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#0C1B3A] px-3 py-2 text-xs font-semibold text-white"
                          >
                            <CircleDollarSign size={14} />
                            Convert
                          </button>
                        )}

                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => openEditModal(visit)}
                            className="inline-flex items-center gap-2 rounded-xl bg-violet-100 px-3 py-2 text-xs font-semibold text-violet-700"
                          >
                            <SquarePen size={14} />
                            Edit
                          </button>
                        )}

                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => openDeleteModal(visit)}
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
                    No site visits found.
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
                {modalMode === "add" && "Add Site Visit"}
                {modalMode === "edit" && "Edit Site Visit"}
                {modalMode === "view" && "View Site Visit"}
              </h3>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl px-3 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Visitor Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={modalMode === "view"}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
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
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Visit Date
                </label>

                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={handleChange}
                  disabled={modalMode === "view"}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Visit Time
                </label>

                <input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  disabled={modalMode === "view"}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
                />
              </div>

              {/* <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Visit Executive
                </label>

                {modalMode === "view" ? (
                  <input
                    type="text"
                    value={
                      selectedVisit
                        ? [
                            getVisitExecutiveName(selectedVisit),
                            getVisitExecutiveRole(selectedVisit),
                            getVisitExecutiveId(selectedVisit),
                          ]
                            .filter(Boolean)
                            .join(" - ") || "-"
                        : "-"
                    }
                    disabled
                    className="w-full rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 outline-none"
                  />
                ) : (
                  <select
                    name="executive"
                    value={formData.executive}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                  >
                    <option value="">Select Visit Executive</option>

                    {executiveUsers.map((user) => (
                      <option key={user._id || user.id} value={user.employeeId}>
                        {user.employeeName} - {user.employeeId} - {user.role}
                      </option>
                    ))}
                  </select>
                )}
              </div> */}

              {modalMode === "view" && (
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Scheduled By
                  </label>

                  <input
                    type="text"
                    value={
                      selectedVisit
                        ? [
                            getScheduledByName(selectedVisit),
                            getScheduledByRole(selectedVisit),
                            getScheduledByEmployeeId(selectedVisit),
                          ]
                            .filter(Boolean)
                            .join(" - ") || "-"
                        : "-"
                    }
                    disabled
                    className="w-full rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Status
                </label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  disabled={modalMode === "view"}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              {modalMode !== "view" && (
                <>
                  {/* <div>
                    <label className="mb-1 block text-sm font-semibold text-slate-700">
                      Plot
                    </label>

                    <select
                      name="plotNo"
                      value={formData.plotNo}
                      onChange={handleChange}
                      className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                    >
                      <option value="">Select Plot</option>

                      {plots
                        .filter((plot) => {
                          const isCurrentSelectedPlot =
                            modalMode === "edit" &&
                            plot.plotNo === formData.plotNo;

                          const plotStatus = normalizeText(plot.status);

                          return (
                            plotStatus === "available" || isCurrentSelectedPlot
                          );
                        })
                        .map((plot) => {
                          const plotStatus = normalizeText(plot.status);
                          const isAvailable = plotStatus === "available";
                          const isCurrentSelectedPlot =
                            modalMode === "edit" &&
                            plot.plotNo === formData.plotNo;

                          return (
                            <option
                              key={plot._id || plot.id}
                              value={plot.plotNo}
                              disabled={!isAvailable && !isCurrentSelectedPlot}
                            >
                              {plot.plotNo} - {plot.size} Sq Yards -{" "}
                              {plot.status}
                            </option>
                          );
                        })}
                    </select>
                  </div> */}

                  {/* <div>
                    <label className="mb-1 block text-sm font-semibold text-slate-700">
                      Plot Size
                    </label>

                    <input
                      type="text"
                      value={
                        plots.find((plot) => plot.plotNo === formData.plotNo)
                          ?.size
                          ? `${
                              plots.find(
                                (plot) => plot.plotNo === formData.plotNo,
                              )?.size
                            } Sq Yards`
                          : "Select plot first"
                      }
                      disabled
                      className="w-full rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 outline-none"
                    />
                  </div> */}
                </>
              )}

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
                        ? "Save Visit"
                        : "Update Visit"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {convertModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Convert to Customer
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Create customer booking from completed site visit.
                </p>
              </div>

              <button
                type="button"
                onClick={closeConvertModal}
                disabled={convertSaving}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-60"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
              <p>
                <b>Name:</b> {convertVisit?.name || "-"}
              </p>
              <p className="mt-1">
                <b>Phone:</b> {convertVisit?.phone || "-"}
              </p>
              <p className="mt-1">
                <b>Visit Interest:</b>{" "}
                {convertVisitIsGeneralEnquiry
                  ? "General Enquiry"
                  : `${formatPlotNo(
                      convertVisitPlot?.plotNo || convertVisit?.plotNo,
                    )}${
                      convertVisitPlot?.size
                        ? ` - ${convertVisitPlot.size} Sq Yards`
                        : ""
                    }${
                      convertVisitPlot?.facing
                        ? ` - ${convertVisitPlot.facing}`
                        : ""
                    }`}
              </p>
            </div>

            <div className="mt-5 space-y-4">
              {convertVisitIsGeneralEnquiry && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Select Available Plot
                  </label>

                  <select
                    name="plotId"
                    value={convertForm.plotId}
                    onChange={handleConvertFormChange}
                    disabled={convertSaving}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#0C1B3A] focus:ring-2 focus:ring-[#0C1B3A]/10 disabled:cursor-not-allowed disabled:bg-slate-100"
                  >
                    <option value="">Select Available Plot</option>

                    {availablePlots.map((plot) => (
                      <option
                        key={plot._id || plot.id}
                        value={plot._id || plot.id}
                      >
                        {formatPlotNo(plot.plotNo)} - {plot.size} Sq Yards
                        {plot.facing ? ` - ${plot.facing}` : ""} - {plot.status}
                      </option>
                    ))}
                  </select>

                  {availablePlots.length === 0 ? (
                    <p className="mt-2 text-xs font-semibold text-red-600">
                      No available plots found.
                    </p>
                  ) : (
                    <p className="mt-2 text-xs text-slate-500">
                      Select the plot the customer wants to book.
                    </p>
                  )}
                </div>
              )}

              {/* Payment Status */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Payment Status
                </label>

                <select
                  name="paymentStatus"
                  value={convertForm.paymentStatus}
                  onChange={handleConvertFormChange}
                  disabled={convertSaving}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none"
                >
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <input
                name="panCard"
                value={convertForm.panCard}
                onChange={handleConvertFormChange}
                placeholder="PAN Card"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none"
              />

              <input
                name="aadhaarCard"
                value={convertForm.aadhaarCard}
                onChange={handleConvertFormChange}
                placeholder="Aadhaar Card"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none"
              />
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeConvertModal}
                disabled={convertSaving}
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmConvertCustomer}
                disabled={convertSaving}
                className="rounded-2xl bg-[#0C1B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0C1B3A] active:bg-[#0C1B3A] focus:bg-[#0C1B3A] disabled:opacity-60"
              >
                {convertSaving ? "Converting..." : "Create Customer"}
              </button>
            </div>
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
                    Delete Site Visit?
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
                  {deleteItem?.name || "this site visit"}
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
                onClick={confirmDeleteVisit}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                <Trash2 size={16} />
                {deleting ? "Deleting..." : "Delete Visit"}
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

export default SiteVisitList;
