import React, { useEffect, useMemo, useState } from "react";
import usePagePermission from "../../hooks/usePagePermission";
import TablePagination from "../../components/TablePagination";
import { listenAutoRefresh } from "../../utils/autoRefresh";
import {
  Map,
  Search,
  Filter,
  CheckCircle2,
  Clock3,
  Eye,
  SquarePen,
  Trash2,
  AlertTriangle,
  X,
  Loader2,
} from "lucide-react";

import {
  getPlots,
  getCachedPlots,
  hasPlotsCache,
  createPlot,
  updatePlot,
  deletePlot,
} from "../../api/plotApi";

const statusClasses = {
  Available: "bg-emerald-100 text-emerald-700",
  Reserved: "bg-amber-100 text-amber-700",
  Sold: "bg-red-100 text-red-700",
};

const emptyForm = {
  plotNo: "",
  size: "",
  facing: "",
  status: "Available",
};

const defaultPagination = {
  page: 1,
  limit: 10,
  totalItems: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

const normalizeArray = (result) => {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.plots)) return result.plots;
  if (Array.isArray(result?.data?.data)) return result.data.data;
  if (Array.isArray(result?.data?.plots)) return result.data.plots;

  return [];
};

const PlotList = () => {
  const { canView, canAdd, canEdit, canDelete } =
    usePagePermission("Plot Management");

  const [plotData, setPlotData] = useState(() => getCachedPlots());

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [facingFilter, setFacingFilter] = useState("All Facing");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [pagination, setPagination] = useState(defaultPagination);

  const [summary, setSummary] = useState({
    totalPlots: 0,
    availablePlots: 0,
    reservedPlots: 0,
    soldPlots: 0,
  });

  const [loading, setLoading] = useState(() => !hasPlotsCache());
  const [refreshing, setRefreshing] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedPlot, setSelectedPlot] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchPlots = async ({ force = false, silent = false } = {}) => {
    const alreadyHasData = plotData.length > 0 || hasPlotsCache();

    try {
      if (!silent && !alreadyHasData) {
        setLoading(true);
      }

      if (alreadyHasData) {
        setRefreshing(true);
      }

      const response = await getPlots({
        force,
        page,
        limit,
        search: searchTerm,
        status: statusFilter,
        facing: facingFilter,
      });

      const plots = Array.isArray(response?.plots)
        ? response.plots
        : normalizeArray(response);

      setPlotData(Array.isArray(plots) ? plots : []);

      setPagination({
        ...defaultPagination,
        ...(response?.pagination || response?.data?.pagination || {}),
      });

      if (response?.summary || response?.data?.summary) {
        setSummary(response.summary || response.data.summary);
      }
    } catch (error) {
      console.error("Plots fetch failed:", error);

      if (!alreadyHasData) {
        setPlotData([]);
      }

      alert(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to load plots from backend.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPlots({ force: true, silent: hasPlotsCache() });
    }, 400);

    return () => clearTimeout(timer);

  }, [page, limit, searchTerm, statusFilter, facingFilter]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, statusFilter, facingFilter, limit]);

  useEffect(() => {
    if (!canView) return;

    const unsubscribe = listenAutoRefresh((event) => {
      if (event.resource === "all" || event.resource === "plots") {
        fetchPlots({ force: true, silent: true });
      }
    });

    return unsubscribe;

  }, [canView]);

  const facingOptions = useMemo(() => {
    return [
      "All Facing",
      ...new Set(plotData.map((plot) => plot.facing).filter(Boolean)),
    ];
  }, [plotData]);

  const summaryCards = [
    {
      id: 1,
      title: "Total Plots",
      value: summary.totalPlots,
      subtitle: "Complete inventory",
      icon: Map,
      iconWrap: "bg-[#0C1B3A]/10 text-[#0C1B3A]",
    },
    {
      id: 2,
      title: "Available Plots",
      value: summary.availablePlots,
      subtitle: "Ready for booking",
      icon: CheckCircle2,
      iconWrap: "bg-emerald-100 text-emerald-600",
    },
    {
      id: 3,
      title: "Reserved Plots",
      value: summary.reservedPlots,
      subtitle: "Temporarily blocked",
      icon: Clock3,
      iconWrap: "bg-amber-100 text-amber-600",
    },
    {
      id: 4,
      title: "Sold Plots",
      value: summary.soldPlots,
      subtitle: "Booked by customers",
      icon: CheckCircle2,
      iconWrap: "bg-red-100 text-red-600",
    },
  ];

  const resetForm = () => {
    setFormData(emptyForm);
    setSelectedPlot(null);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const openAddModal = () => {
    if (!canAdd) {
      alert("You don't have permission to add plot.");
      return;
    }

    resetForm();
    setModalMode("add");
    setIsModalOpen(true);
  };

  const openViewModal = (plot) => {
    setSelectedPlot(plot);
    setFormData({
      plotNo: plot.plotNo || "",
      size: plot.size ? `${plot.size}` : "",
      facing: plot.facing || "",
      status: plot.status || "Available",
    });
    setModalMode("view");
    setIsModalOpen(true);
  };

  const openEditModal = (plot) => {
    if (!canEdit) {
      alert("You don't have permission to edit plot.");
      return;
    }

    setSelectedPlot(plot);
    setFormData({
      plotNo: plot.plotNo || "",
      size: plot.size ? `${plot.size}` : "",
      facing: plot.facing || "",
      status: plot.status || "Available",
    });
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const openDeleteModal = (plot) => {
    if (!canDelete) {
      alert("You don't have permission to delete plot.");
      return;
    }

    setDeleteItem(plot);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;

    setDeleteItem(null);
    setDeleteModalOpen(false);
  };

  const confirmDeletePlot = async () => {
    if (!deleteItem) return;

    const id = deleteItem._id || deleteItem.id;

    if (!id) {
      alert("Plot ID missing. Please refresh and try again.");
      return;
    }

    try {
      setDeleting(true);

      await deletePlot(id);
      closeDeleteModal();
      await fetchPlots({ force: true });
    } catch (error) {
      console.error("Plot delete failed:", error);
      alert(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete plot.",
      );
    } finally {
      setDeleting(false);
    }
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

    if (saving) return;

    if (modalMode === "add" && !canAdd) {
      alert("You don't have permission to add plot.");
      return;
    }

    if (modalMode === "edit" && !canEdit) {
      alert("You don't have permission to edit plot.");
      return;
    }

    if (
      !String(formData.plotNo).trim() ||
      !String(formData.size).trim() ||
      !String(formData.facing).trim() ||
      !String(formData.status).trim()
    ) {
      alert("Please fill all fields.");
      return;
    }

    const payload = {
      plotNo: String(formData.plotNo).trim(),
      size: Number(String(formData.size).replace(/[^\d.]/g, "")),
      facing: String(formData.facing).trim(),
      status: String(formData.status).trim(),
    };

    if (!payload.size || Number.isNaN(payload.size)) {
      alert("Please enter a valid plot size.");
      return;
    }

    try {
      setSaving(true);

      if (modalMode === "add") {
        await createPlot(payload);
      }

      if (modalMode === "edit") {
        const id = selectedPlot?._id || selectedPlot?.id;

        if (!id) {
          alert("Plot ID missing. Please refresh and try again.");
          return;
        }

        await updatePlot(id, payload);
      }

      closeModal();
      await fetchPlots({ force: true });
    } catch (error) {
      console.error("Plot save failed:", error);
      alert(
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message ||
          "Plot save failed.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (!canView) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-slate-600 shadow-sm">
        You don't have permission to view Plot Management.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="w-full flex-1">
          <div className="flex min-h-[120px] w-full flex-col justify-center rounded-[2rem] bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#0C1B3A] p-8 text-white shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#C89B3C]">
              Shreyas One City
            </p>

            <h2 className="mt-3 text-4xl font-bold tracking-tight">
              Plot Management
            </h2>
          </div>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white shadow-lg transition hover:bg-[#10264F]"
          >
            + Add Plot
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

      <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-col gap-4">
          <div className="flex w-full flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex w-full flex-col gap-3 md:flex-row">
              <div className="flex w-full items-center gap-3 rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3 md:max-w-md">
                <Search size={18} className="text-slate-400" />

                <input
                  type="text"
                  placeholder="Search plot no, size, facing, status..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3">
                <Filter size={18} className="text-slate-400" />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-transparent text-sm text-slate-700 outline-none"
                >
                  <option value="All Status">All Status</option>
                  <option value="Available">Available</option>
                  <option value="Reserved">Reserved</option>
                  <option value="Sold">Sold</option>
                </select>
              </div>

              <div className="rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3">
                <select
                  value={facingFilter}
                  onChange={(e) => setFacingFilter(e.target.value)}
                  className="bg-transparent text-sm text-slate-700 outline-none"
                >
                  {facingOptions.map((facing) => (
                    <option key={facing} value={facing}>
                      {facing}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <TablePagination
            loading={loading || refreshing}
            page={pagination.page}
            limit={limit}
            totalItems={pagination.totalItems}
            totalPages={pagination.totalPages}
            currentCount={plotData.length}
            itemLabel="plots"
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
                <th className="px-4 py-4 font-semibold">Plot No</th>
                <th className="px-4 py-4 font-semibold">Size</th>
                <th className="px-4 py-4 font-semibold">Facing</th>
                <th className="px-4 py-4 font-semibold">Status</th>
                <th className="rounded-r-2xl px-4 py-4 font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    Loading plots...
                  </td>
                </tr>
              ) : plotData.length > 0 ? (
                plotData.map((plot, index) => (
                  <tr key={plot._id || plot.id || index} className="transition hover:bg-[#FBF8F2]">
                    <td className="px-4 py-4 text-sm font-medium text-slate-700">
                      #{(pagination.page - 1) * pagination.limit + index + 1}
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold text-[#0C1B3A]">
                      {plot.plotNo || "-"}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      {plot.size || "-"} Sq.Yds
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      {plot.facing || "-"}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusClasses[plot.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {plot.status || "-"}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {canView && (
                          <button
                            type="button"
                            onClick={() => openViewModal(plot)}
                            className="inline-flex items-center gap-2 rounded-xl bg-sky-100 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-200"
                          >
                            <Eye size={14} />
                            View
                          </button>
                        )}

                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => openEditModal(plot)}
                            className="inline-flex items-center gap-2 rounded-xl bg-violet-100 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-200"
                          >
                            <SquarePen size={14} />
                            Edit
                          </button>
                        )}

                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => openDeleteModal(plot)}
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
                    colSpan="6"
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    No plots found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {refreshing && !loading && (
          <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-500">
            <Loader2 size={16} className="animate-spin" />
            Refreshing latest plot data...
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-slate-900">
                {modalMode === "add"
                  ? "Add Plot"
                  : modalMode === "edit"
                    ? "Edit Plot"
                    : "View Plot"}
              </h3>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl px-3 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Plot No
                  </label>

                  <input
                    type="text"
                    name="plotNo"
                    value={formData.plotNo}
                    disabled={modalMode === "view"}
                    onChange={handleChange}
                    placeholder="Ex: Plot-101"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Size
                  </label>

                  <input
                    type="text"
                    name="size"
                    value={formData.size}
                    disabled={modalMode === "view"}
                    onChange={handleChange}
                    placeholder="Ex: 200"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Facing
                  </label>

                  <input
                    type="text"
                    name="facing"
                    value={formData.facing}
                    disabled={modalMode === "view"}
                    onChange={handleChange}
                    placeholder="Ex: East"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    disabled={modalMode === "view"}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none disabled:bg-slate-100"
                  >
                    <option value="Available">Available</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Sold">Sold</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-2xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Close
                </button>

                {modalMode !== "view" && (
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white transition hover:bg-[#10264F] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving && <Loader2 size={16} className="animate-spin" />}
                    {modalMode === "add" ? "Save Plot" : "Update Plot"}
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
                    Delete Plot?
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
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-600">
                Are you sure you want to delete{" "}
                <span className="font-bold text-slate-900">
                  {deleteItem?.plotNo || "this plot"}
                </span>
                ?
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleting}
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeletePlot}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 size={16} />
                {deleting ? "Deleting..." : "Delete Plot"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlotList;