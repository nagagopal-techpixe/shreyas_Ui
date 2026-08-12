import React, { useEffect, useMemo, useState } from "react";
import usePagePermission from "../../hooks/usePagePermission";
import { listenAutoRefresh } from "../../utils/autoRefresh";
import TablePagination from "../../components/TablePagination";
import {
  Search,
  Filter,
  UserRoundCheck,
  CircleDollarSign,
  Eye,
  X,
  Plus,
  Trash2,
  AlertTriangle,
  SquarePen,
} from "lucide-react";

import {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from "../../api/customerApi";

import { getPlots } from "../../api/plotApi";
import { getSiteVisits } from "../../api/siteVisitApi";

const statusClasses = {
  Completed: "bg-emerald-100 text-emerald-700",
  Pending: "bg-amber-100 text-amber-700",
};

const emptyForm = {
  siteVisitId: "",
  name: "",
  phone: "",
  plotId: "",
  paymentStatus: "Pending",
  panCard: "",
  aadhaarCard: "",
};

const normalizeText = (value = "") =>
  String(value || "")
    .trim()
    .toLowerCase();

const CustomerList = () => {
  const { canView, canAdd, canEdit, canDelete } =
    usePagePermission("Customers");

  const [customerData, setCustomerData] = useState([]);
  const [plotData, setPlotData] = useState([]);
  const [siteVisitData, setSiteVisitData] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("All Status");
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
    totalCustomers: 0,
    completedPayments: 0,
    pendingPayments: 0,
  });
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loading, setLoading] = useState(false);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusItem, setStatusItem] = useState(null);
  const [statusForm, setStatusForm] = useState({
    paymentStatus: "Pending",
  });
  const [statusUpdating, setStatusUpdating] = useState(false);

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

    if (Array.isArray(result?.data?.customers)) {
      return result.data.customers;
    }

    if (Array.isArray(result?.data?.plots)) {
      return result.data.plots;
    }

    if (Array.isArray(result?.data?.siteVisits)) {
      return result.data.siteVisits;
    }

    if (Array.isArray(result?.data?.data)) {
      return result.data.data;
    }

    if (Array.isArray(result?.data)) {
      return result.data;
    }

    if (Array.isArray(result?.customers)) return result.customers;
    if (Array.isArray(result?.plots)) return result.plots;
    if (Array.isArray(result?.siteVisits)) return result.siteVisits;

    return [];
  };

  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const result = await getCustomers({
        page,
        limit,
        search: searchTerm,
        paymentStatus: paymentFilter,
      });

      const customers = Array.isArray(result?.data?.customers)
        ? result.data.customers
        : Array.isArray(result?.customers)
          ? result.customers
          : normalizeArray(result);

      setCustomerData(customers);

      if (result?.data?.pagination) {
        setPagination(result.data.pagination);
      }

      if (result?.data?.summary) {
        setSummary(result.data.summary);
      }
    } catch (error) {
      console.error("Customers fetch failed:", error);

      showMessage({
        type: "error",
        title: "Load Failed",
        message: getErrorMessage(error, "Failed to load customers."),
      });

      setCustomerData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlots = async () => {
    try {
      const result = await getPlots();
      setPlotData(normalizeArray(result));
    } catch (error) {
      console.error("Plots fetch failed:", error);
      setPlotData([]);
    }
  };

  const fetchSiteVisits = async () => {
    try {
      const result = await getSiteVisits();
      setSiteVisitData(normalizeArray(result));
    } catch (error) {
      console.error("Site visits fetch failed:", error);
      setSiteVisitData([]);
    }
  };

  const fetchAllData = async () => {
    if (!canView) return;

    await Promise.all([fetchCustomers(), fetchPlots(), fetchSiteVisits()]);
  };

  useEffect(() => {
    if (!canView) {
      setCustomerData([]);
      setPlotData([]);
      setSiteVisitData([]);
      setLoading(false);
      return;
    }

    fetchPlots();
    fetchSiteVisits();
  }, [canView]);

  useEffect(() => {
    if (!canView) return;

    const timer = setTimeout(() => {
      fetchCustomers();
    }, 400);

    return () => clearTimeout(timer);
  }, [canView, page, limit, searchTerm, paymentFilter]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, paymentFilter, limit]);

  useEffect(() => {
    if (!canView) return;

    return listenAutoRefresh(fetchAllData);
  }, [canView]);

  const getBookedPlot = (customer) => {
    if (customer.plotId && typeof customer.plotId === "object") {
      return `${customer.plotId.plotNo} - ${customer.plotId.size} Sq Yards`;
    }

    return (
      customer.bookedPlot || customer.plotNo || customer.plotId?.plotNo || "-"
    );
  };

  const getSoldByName = (customer) => {
    const soldBy = customer.soldByEmployee || {};

    const populatedEmployee =
      soldBy.roleUserId && typeof soldBy.roleUserId === "object"
        ? soldBy.roleUserId
        : null;

    return (
      soldBy.employeeName ||
      populatedEmployee?.employeeName ||
      populatedEmployee?.username ||
      ""
    );
  };

  const getSoldByEmployeeId = (customer) => {
    const soldBy = customer.soldByEmployee || {};

    const populatedEmployee =
      soldBy.roleUserId && typeof soldBy.roleUserId === "object"
        ? soldBy.roleUserId
        : null;

    return soldBy.employeeId || populatedEmployee?.employeeId || "";
  };

  const getSoldByRole = (customer) => {
    const soldBy = customer.soldByEmployee || {};

    const populatedEmployee =
      soldBy.roleUserId && typeof soldBy.roleUserId === "object"
        ? soldBy.roleUserId
        : null;

    return soldBy.role || populatedEmployee?.role || "";
  };

  const getSoldByEmployee = (customer) => {
    const employeeName = getSoldByName(customer);
    const employeeId = getSoldByEmployeeId(customer);
    const role = getSoldByRole(customer);

    if (!employeeName && !employeeId && !role) {
      return "-";
    }

    return `${employeeName || "Employee"}${
      employeeId ? ` (${employeeId})` : ""
    }${role ? ` - ${role}` : ""}`;
  };

  const bookedSiteVisitIds = new Set(
    customerData
      .map((customer) =>
        typeof customer.siteVisitId === "object"
          ? customer.siteVisitId?._id
          : customer.siteVisitId,
      )
      .filter(Boolean),
  );

  const bookableSiteVisits = siteVisitData.filter((visit) => {
    const visitId = visit._id || visit.id;

    if (!visitId) return false;
    if (bookedSiteVisitIds.has(visitId)) return false;

    return visit.status === "Scheduled" || visit.status === "Completed";
  });
  const completedCustomers = customerData.filter(
    (item) => item.paymentStatus === "Completed",
  );

  const pendingCustomers = customerData.filter(
    (item) => item.paymentStatus === "Pending",
  );

  const salesBookingPerformance = useMemo(() => {
    const performanceMap = {};

    customerData.forEach((customer) => {
      const employeeName = getSoldByName(customer);
      const employeeId = getSoldByEmployeeId(customer);
      const role = getSoldByRole(customer);

      if (!employeeName && !employeeId) return;

      const key = employeeId || employeeName;

      if (!performanceMap[key]) {
        performanceMap[key] = {
          employeeName: employeeName || "Employee",
          employeeId,
          role: role || "Employee",
          totalBookings: 0,
          completedPayments: 0,
          pendingPayments: 0,
        };
      }

      performanceMap[key].totalBookings += 1;

      if (customer.paymentStatus === "Completed") {
        performanceMap[key].completedPayments += 1;
      }

      if (customer.paymentStatus === "Pending") {
        performanceMap[key].pendingPayments += 1;
      }
    });

    return Object.values(performanceMap).sort(
      (a, b) => b.totalBookings - a.totalBookings,
    );
  }, [customerData]);

  const openAddModal = () => {
    if (!canAdd) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to add customer.",
      });
      return;
    }

    setFormData(emptyForm);
    setIsFormOpen(true);
  };

  const closeAddModal = () => {
    if (saving) return;

    setFormData(emptyForm);
    setIsFormOpen(false);
  };

  const openViewModal = (customer) => {
    if (!canView) return;
    setSelectedCustomer(customer);
  };

  const closeViewModal = () => {
    setSelectedCustomer(null);
  };

  const openDeleteModal = (customer) => {
    if (!canDelete) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to delete customer.",
      });
      return;
    }

    setDeleteItem(customer);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;

    setDeleteItem(null);
    setDeleteModalOpen(false);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    if (name === "siteVisitId") {
      if (!value) {
        setFormData((prev) => ({
          ...prev,
          siteVisitId: "",
          name: "",
          phone: "",
          plotId: "",
        }));

        return;
      }

      const selectedVisit = siteVisitData.find(
        (visit) => (visit._id || visit.id) === value,
      );

      if (!selectedVisit) {
        showMessage({
          type: "error",
          title: "Site Visit Not Found",
          message: "The selected site visit could not be found.",
        });

        return;
      }

      const selectedPlot = selectedVisit.plotNo
        ? plotData.find((plot) => plot.plotNo === selectedVisit.plotNo)
        : null;

      const isSelectedPlotAvailable =
        selectedPlot && normalizeText(selectedPlot.status) === "available";

      setFormData((prev) => ({
        ...prev,
        siteVisitId: value,
        name: selectedVisit.name || "",
        phone: selectedVisit.phone || "",
        plotId: isSelectedPlotAvailable ? selectedPlot._id : "",
      }));

      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateCustomerForm = () => {
    if (!formData.name.trim() || !formData.phone.trim() || !formData.plotId) {
      showMessage({
        type: "error",
        title: "Required Fields Missing",
        message: "Customer name, phone and plot are required.",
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

    return true;
  };

  const handleAddCustomer = async (e) => {
    e.preventDefault();

    if (!canAdd) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to add customer.",
      });
      return;
    }

    if (!validateCustomerForm()) return;

    const selectedPlot = plotData.find((plot) => plot._id === formData.plotId);

    const selectedPlotStatus = normalizeText(selectedPlot?.status);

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
          selectedPlotStatus === "reserved"
            ? "This plot already has a pending customer booking. Please select another available plot."
            : selectedPlotStatus === "sold"
              ? "This plot is already sold. Please select another available plot."
              : "This plot is not available for customer booking. Please select another available plot.",
      });

      return;
    }

    const payload = {
      siteVisitId: formData.siteVisitId || null,
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      plotId: formData.plotId,
      bookedPlot: selectedPlot?.plotNo || "",
      plotSize: selectedPlot?.size ? `${selectedPlot.size} Sq Yards` : "",
      paymentStatus: formData.paymentStatus,
      panCard: formData.panCard.trim(),
      aadhaarCard: formData.aadhaarCard.trim(),
    };

    try {
      setSaving(true);

      await createCustomer(payload);

      closeAddModal();
      await fetchAllData();
    } catch (error) {
      showMessage({
        type: "error",
        title: "Customer Save Failed",
        message: getErrorMessage(error, "Customer save failed."),
      });
    } finally {
      setSaving(false);
    }
  };

  const openStatusModal = (customer) => {
    if (!canEdit) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to update customer.",
      });
      return;
    }

    setStatusItem(customer);
    setStatusForm({
      paymentStatus: customer.paymentStatus || "Pending",
    });
    setStatusModalOpen(true);
  };

  const closeStatusModal = () => {
    if (statusUpdating) return;

    setStatusItem(null);
    setStatusForm({
      paymentStatus: "Pending",
    });
    setStatusModalOpen(false);
  };

  const handleStatusChange = (e) => {
    const { name, value } = e.target;

    setStatusForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const confirmUpdateStatus = async () => {
    if (!statusItem) return;

    if (!canEdit) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to update customer.",
      });
      return;
    }

    try {
      setStatusUpdating(true);

      const plotId =
        typeof statusItem.plotId === "object"
          ? statusItem.plotId?._id
          : statusItem.plotId;

      await updateCustomer(statusItem._id, {
        name: statusItem.name,
        phone: statusItem.phone,
        siteVisitId:
          typeof statusItem.siteVisitId === "object"
            ? statusItem.siteVisitId?._id
            : statusItem.siteVisitId || null,
        plotId,
        paymentStatus: statusForm.paymentStatus,
        panCard: statusItem.panCard || "",
        aadhaarCard: statusItem.aadhaarCard || "",
      });

      closeStatusModal();
      await fetchAllData();
    } catch (error) {
      showMessage({
        type: "error",
        title: "Update Failed",
        message: getErrorMessage(error, "Failed to update payment status."),
      });
    } finally {
      setStatusUpdating(false);
    }
  };

  const confirmDeleteCustomer = async () => {
    if (!deleteItem) return;

    if (!canDelete) {
      showMessage({
        type: "error",
        title: "Permission Denied",
        message: "You don't have permission to delete customer.",
      });
      return;
    }

    try {
      setDeleting(true);

      await deleteCustomer(deleteItem._id);

      closeDeleteModal();
      await fetchAllData();
    } catch (error) {
      showMessage({
        type: "error",
        title: "Delete Failed",
        message: getErrorMessage(error, "Failed to delete customer."),
      });
    } finally {
      setDeleting(false);
    }
  };

  if (!canView) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-slate-600 shadow-sm">
        You don't have permission to view Customers.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="w-full flex-1">
          <div className="rounded-[2rem] bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#0C1B3A] p-8 text-white shadow-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#C89B3C]">
              Shreyas One City
            </p>

            <h2 className="mt-3 text-4xl font-bold tracking-tight">
              Sold plot customer booking details for Shreyas One City.
            </h2>
          </div>
        </div>

        {canAdd && (
          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white transition hover:bg-[#10264F]"
          >
            <Plus size={18} />
            Add Customer
          </button>
        )}
      </div>

      {loading && (
        <div className="rounded-2xl bg-white p-4 text-sm font-semibold text-slate-500">
          Loading customers...
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <UserRoundCheck className="text-[#0C1B3A]" />
          <p className="mt-4 text-sm font-semibold text-slate-500">
            Total Customers
          </p>
          <h3 className="mt-2 text-3xl font-bold text-[#0C1B3A]">
            {summary.totalCustomers}
          </h3>
        </div>

        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <CircleDollarSign className="text-emerald-600" />
          <p className="mt-4 text-sm font-semibold text-slate-500">
            Completed Payments
          </p>
          <h3 className="mt-2 text-3xl font-bold text-[#0C1B3A]">
            {summary.completedPayments}
          </h3>
        </div>

        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <CircleDollarSign className="text-amber-600" />
          <p className="mt-4 text-sm font-semibold text-slate-500">
            Pending Payments
          </p>
          <h3 className="mt-2 text-3xl font-bold text-[#0C1B3A]">
            {summary.pendingPayments}
          </h3>
        </div>
      </div>

      {/* {salesBookingPerformance.length > 0 && (
        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold text-[#0C1B3A]">
            Sales Booking Performance
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Customer bookings created by each employee.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {salesBookingPerformance.map((item) => (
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
                  {item.totalBookings}
                </p>

                <p className="text-xs text-slate-500">Customer bookings</p>

                <p className="mt-2 text-xs font-semibold text-emerald-700">
                  {item.completedPayments} completed payments
                </p>

                <p className="mt-1 text-xs font-semibold text-amber-700">
                  {item.pendingPayments} pending payments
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
                  placeholder="Search customer, phone, plot, sold by, PAN, Aadhaar..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3">
                <Filter size={18} className="text-slate-400" />

                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  className="bg-transparent text-sm text-slate-700 outline-none"
                >
                  <option value="All Status">All Status</option>
                  <option value="Completed">Completed</option>
                  <option value="Pending">Pending</option>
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
            currentCount={customerData.length}
            itemLabel="customers"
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
          <table className="min-w-full text-left">
            <thead>
              <tr className="bg-[#F8F5EF] text-sm text-slate-500">
                <th className="rounded-l-2xl px-4 py-4 font-semibold">ID</th>
                <th className="px-4 py-4 font-semibold">Customer Name</th>
                <th className="px-4 py-4 font-semibold">Phone</th>
                <th className="px-4 py-4 font-semibold">Booked Plot</th>
                <th className="px-4 py-4 font-semibold">Payment Status</th>
                <th className="px-4 py-4 font-semibold">Sold By</th>
                <th className="rounded-r-2xl px-4 py-4 font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {customerData.length > 0 ? (
                customerData.map((customer, index) => (
                  <tr
                    key={customer._id || index}
                    className="transition hover:bg-[#FBF8F2]"
                  >
                    <td className="px-4 py-4 text-sm font-medium text-slate-700">
                      #{(pagination.page - 1) * pagination.limit + index + 1}
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                      {customer.name}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {customer.phone}
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold text-[#0C1B3A]">
                      {getBookedPlot(customer)}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusClasses[customer.paymentStatus] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {customer.paymentStatus}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold text-slate-700">
                      {getSoldByEmployee(customer)}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {canView && (
                          <button
                            onClick={() => openViewModal(customer)}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#0C1B3A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#10264F]"
                          >
                            <Eye size={14} />
                            View
                          </button>
                        )}

                        {canEdit && (
                          <button
                            onClick={() => openStatusModal(customer)}
                            className="inline-flex items-center gap-2 rounded-xl bg-violet-100 px-4 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-200"
                          >
                            <SquarePen size={14} />
                            Edit
                          </button>
                        )}

                        {canDelete && (
                          <button
                            onClick={() => openDeleteModal(customer)}
                            className="inline-flex items-center gap-2 rounded-xl bg-red-100 px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-200"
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
                    colSpan="7"
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between">
              <h3 className="text-2xl font-bold text-[#0C1B3A]">
                Add Customer
              </h3>

              <button
                onClick={closeAddModal}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddCustomer} className="space-y-4">
              <select
                name="siteVisitId"
                value={formData.siteVisitId}
                onChange={handleFormChange}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none"
              >
                <option value="">Direct Customer / No Site Visit</option>

                {bookableSiteVisits.map((visit) => (
                  <option
                    key={visit._id || visit.id}
                    value={visit._id || visit.id}
                  >
                    {visit.name || "Visitor"} - {visit.phone || "No Phone"} -{" "}
                    {visit.date || "No Date"} - {visit.time || "No Time"} -{" "}
                    {visit.status || "Scheduled"}
                  </option>
                ))}
              </select>

              <input
                name="name"
                value={formData.name}
                onChange={handleFormChange}
                placeholder="Customer Name"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none"
              />

              <input
                name="phone"
                value={formData.phone}
                onChange={handleFormChange}
                placeholder="Phone"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none"
              />

              <select
                name="plotId"
                value={formData.plotId}
                onChange={handleFormChange}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none"
              >
                <option value="">Select Plot</option>

                {plotData
                  .filter((plot) => normalizeText(plot.status) === "available")
                  .map((plot) => (
                    <option key={plot._id} value={plot._id}>
                      {plot.plotNo} - {plot.size} Sq Yards - {plot.status}
                    </option>
                  ))}
              </select>

              <select
                name="paymentStatus"
                value={formData.paymentStatus}
                onChange={handleFormChange}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none"
              >
                <option>Pending</option>
                <option>Completed</option>
              </select>

              <input
                name="panCard"
                value={formData.panCard}
                onChange={handleFormChange}
                placeholder="PAN Card"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none"
              />

              <input
                name="aadhaarCard"
                value={formData.aadhaarCard}
                onChange={handleFormChange}
                placeholder="Aadhaar Card"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none"
              />

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={closeAddModal}
                  className="rounded-2xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white hover:bg-[#10264F] disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Add Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between">
              <h3 className="text-2xl font-bold text-[#0C1B3A]">
                Customer Booking Details
              </h3>

              <button
                onClick={closeViewModal}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <p>
                <b>Name:</b> {selectedCustomer.name}
              </p>
              <p>
                <b>Phone:</b> {selectedCustomer.phone}
              </p>
              <p>
                <b>Booked Plot:</b> {getBookedPlot(selectedCustomer)}
              </p>
              <p>
                <b>PAN:</b> {selectedCustomer.panCard || "-"}
              </p>
              <p>
                <b>Aadhaar:</b> {selectedCustomer.aadhaarCard || "-"}
              </p>
              <p>
                <b>Payment:</b> {selectedCustomer.paymentStatus}
              </p>
              <p>
                <b>Sold By:</b> {getSoldByEmployee(selectedCustomer)}
              </p>
            </div>
          </div>
        </div>
      )}

      {statusModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Update Payment Status
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Change pending payment to completed when amount is received.
                </p>
              </div>

              <button
                type="button"
                onClick={closeStatusModal}
                disabled={statusUpdating}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-60"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
              <p>
                <b>Customer:</b> {statusItem?.name}
              </p>
              <p className="mt-1">
                <b>Plot:</b> {statusItem ? getBookedPlot(statusItem) : "-"}
              </p>
              <p className="mt-1">
                <b>Sold By:</b>{" "}
                {statusItem ? getSoldByEmployee(statusItem) : "-"}
              </p>
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Payment Status
              </label>

              <select
                name="paymentStatus"
                value={statusForm.paymentStatus}
                onChange={handleStatusChange}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none"
              >
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeStatusModal}
                disabled={statusUpdating}
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmUpdateStatus}
                disabled={statusUpdating}
                className="rounded-2xl bg-[#0C1B3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#10264F] disabled:opacity-60"
              >
                {statusUpdating ? "Updating..." : "Update Status"}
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
                    Delete Customer?
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    This action cannot be undone.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleting}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-60"
              >
                <X size={18} />
              </button>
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
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteCustomer}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-red-700 disabled:opacity-60"
              >
                <Trash2 size={16} />
                {deleting ? "Deleting..." : "Delete Customer"}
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

export default CustomerList;
