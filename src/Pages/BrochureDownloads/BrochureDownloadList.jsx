import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AlertTriangle,
  CalendarDays,
  FileDown,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";

import usePagePermission from "../../hooks/usePagePermission";
import TablePagination from "../../components/TablePagination";

import {
  deleteBrochureDownload,
  getBrochureDownloads,
} from "../../api/brochureDownloadApi";

const INDIA_TIME_ZONE = "Asia/Kolkata";

const defaultPagination = {
  page: 1,
  limit: 10,
  totalItems: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

const defaultSummary = {
  totalDownloads: 0,
  matchingDownloads: 0,
};

const formatIndianDate = (dateValue = "") => {
  if (!dateValue) return "-";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return date.toLocaleDateString("en-IN", {
    timeZone: INDIA_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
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

const normalizeDownload = (item, index) => ({
  id: item._id || item.id || index + 1,

  fullName:
    item.fullName ||
    item.name ||
    "Unknown Visitor",

  phoneNumber:
    item.phoneNumber ||
    item.phone ||
    "",

  source:
    item.source ||
    "Website Brochure",

  downloadedAt:
    item.downloadedAt ||
    item.createdAt ||
    "",

  createdAt:
    item.createdAt ||
    item.downloadedAt ||
    "",
});

const getErrorMessage = (
  error,
  fallback = "Something went wrong.",
) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
};

const BrochureDownloadList = () => {
  const { canView, canDelete } = usePagePermission(
    "Brochure Downloads",
  );

  const [downloads, setDownloads] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [pagination, setPagination] = useState(
    defaultPagination,
  );

  const [summary, setSummary] = useState(
    defaultSummary,
  );

  const [loading, setLoading] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] =
    useState(false);

  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [messageModal, setMessageModal] = useState({
    open: false,
    type: "error",
    title: "",
    message: "",
  });

  const showMessage = ({
    type = "error",
    title,
    message,
  }) => {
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

  const fetchDownloads = useCallback(async () => {
    if (!canView) return;

    try {
      setLoading(true);

      const result = await getBrochureDownloads({
        page,
        limit,
        search: searchTerm,
      });

      const payload = result?.data || {};

      const records = Array.isArray(
        payload.brochureDownloads,
      )
        ? payload.brochureDownloads
        : Array.isArray(result?.brochureDownloads)
          ? result.brochureDownloads
          : Array.isArray(payload)
            ? payload
            : [];

      setDownloads(
        records.map(normalizeDownload),
      );

      setPagination({
        ...defaultPagination,
        ...(payload.pagination || {}),
      });

      setSummary({
        ...defaultSummary,
        ...(payload.summary || {}),
      });
    } catch (error) {
      console.error(
        "Fetch brochure downloads failed:",
        error,
      );

      setDownloads([]);

      showMessage({
        type: "error",
        title: "Brochure Downloads Load Failed",
        message: getErrorMessage(
          error,
          "Unable to load brochure download records.",
        ),
      });
    } finally {
      setLoading(false);
    }
  }, [
    canView,
    page,
    limit,
    searchTerm,
  ]);

  useEffect(() => {
    if (!canView) {
      setDownloads([]);
      setLoading(false);
      return;
    }

    const timer = window.setTimeout(() => {
      fetchDownloads();
    }, 400);

    return () => {
      window.clearTimeout(timer);
    };
  }, [canView, fetchDownloads]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, limit]);

  const openDeleteModal = (item) => {
    if (!canDelete) {
      showMessage({
        type: "warning",
        title: "Permission Denied",
        message:
          "You don't have permission to delete brochure download records.",
      });

      return;
    }

    setDeleteItem(item);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;

    setDeleteItem(null);
    setDeleteModalOpen(false);
  };

  const confirmDelete = async () => {
    if (!deleteItem?.id || deleting) return;

    try {
      setDeleting(true);

      await deleteBrochureDownload(
        deleteItem.id,
      );

      setDeleteModalOpen(false);
      setDeleteItem(null);

      showMessage({
        type: "success",
        title: "Record Deleted",
        message:
          "Brochure download record deleted successfully.",
      });

      if (
        downloads.length === 1 &&
        page > 1
      ) {
        setPage((previous) =>
          Math.max(previous - 1, 1),
        );
      } else {
        await fetchDownloads();
      }
    } catch (error) {
      console.error(
        "Delete brochure download failed:",
        error,
      );

      showMessage({
        type: "error",
        title: "Delete Failed",
        message: getErrorMessage(
          error,
          "Unable to delete brochure download record.",
        ),
      });
    } finally {
      setDeleting(false);
    }
  };

  const latestDownload = downloads[0];

  const summaryCards = useMemo(
    () => [
      {
        id: 1,
        title: "Total Downloads",
        value:
          summary.totalDownloads ||
          pagination.totalItems ||
          0,
        subtitle:
          "All brochure requests received",
        icon: FileDown,
        iconWrap:
          "bg-[#0C1B3A]/10 text-[#0C1B3A]",
      },
      {
        id: 2,
        title: "Matching Results",
        value:
          summary.matchingDownloads ||
          pagination.totalItems ||
          0,
        subtitle:
          "Records matching current search",
        icon: Search,
        iconWrap:
          "bg-emerald-100 text-emerald-700",
      },
      {
        id: 3,
        title: "Visible This Page",
        value: downloads.length,
        subtitle:
          `${pagination.totalItems || 0} total matching records`,
        icon: Users,
        iconWrap:
          "bg-amber-100 text-amber-700",
      },
      {
        id: 4,
        title: "Latest Download",
        value: latestDownload
          ? formatIndianDate(
              latestDownload.downloadedAt,
            )
          : "N/A",
        subtitle: latestDownload
          ? formatIndianOnlyTime(
              latestDownload.downloadedAt,
            )
          : "No brochure activity",
        icon: CalendarDays,
        iconWrap:
          "bg-violet-100 text-violet-700",
      },
    ],
    [
      downloads,
      latestDownload,
      pagination.totalItems,
      summary.matchingDownloads,
      summary.totalDownloads,
    ],
  );

  if (!canView) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-slate-600 shadow-sm">
        You don't have permission to view
        Brochure Downloads.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="w-full flex-1">
          <div className="flex min-h-[120px] w-full flex-col justify-center rounded-[2rem] bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#0C1B3A] p-8 text-white shadow-xl">
            <h2 className="mt-3 text-4xl font-bold tracking-tight">
              Manage all brochure download requests
              and visitor contact details.
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchDownloads}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-[#10264F] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={
              loading ? "animate-spin" : ""
            }
          />

          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <div
            key={card.id}
            className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-500">
                  {card.title}
                </p>

                <h3 className="mt-3 truncate text-2xl font-bold text-[#0C1B3A]">
                  {card.value}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {card.subtitle}
                </p>
              </div>

              <div
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${card.iconWrap}`}
              >
                <card.icon size={22} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Search, Pagination and Table */}
      <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-col gap-4">
          <div className="flex w-full flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex w-full flex-col gap-3 md:flex-row">
              <div className="flex w-full items-center gap-3 rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3 md:max-w-md">
                <Search
                  size={18}
                  className="text-slate-400"
                />

                <input
                  type="text"
                  placeholder="Search name, phone number or source..."
                  value={searchTerm}
                  onChange={(event) =>
                    setSearchTerm(
                      event.target.value,
                    )
                  }
                  className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>
            </div>
          </div>

          <TablePagination
            loading={loading}
            page={pagination.page}
            limit={limit}
            totalItems={
              pagination.totalItems
            }
            totalPages={
              pagination.totalPages
            }
            currentCount={downloads.length}
            itemLabel="downloads"
            hasPrevPage={
              pagination.hasPrevPage
            }
            hasNextPage={
              pagination.hasNextPage
            }
            onPageChange={setPage}
            onLimitChange={(value) => {
              setLimit(value);
              setPage(1);
            }}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[900px] w-full text-left">
            <thead>
              <tr className="bg-[#F8F5EF] text-sm text-slate-500">
                <th className="rounded-l-2xl px-4 py-4 font-semibold">
                  ID
                </th>

                <th className="px-4 py-4 font-semibold">
                  Full Name
                </th>

                <th className="px-4 py-4 font-semibold">
                  Phone Number
                </th>

                <th className="px-4 py-4 font-semibold">
                  Source
                </th>

                <th className="px-4 py-4 font-semibold">
                  Download Date & Time
                </th>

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
                    className="px-5 py-8 text-center text-sm text-slate-500"
                  >
                    Loading brochure downloads...
                  </td>
                </tr>
              ) : downloads.length > 0 ? (
                downloads.map(
                  (item, index) => (
                    <tr
                      key={item.id}
                      className="transition hover:bg-[#FBF8F2]"
                    >
                      <td className="px-4 py-4 text-sm font-medium text-slate-700">
                        #
                        {(pagination.page - 1) *
                          pagination.limit +
                          index +
                          1}
                      </td>

                      <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                        {item.fullName}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {item.phoneNumber || "-"}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        <div className="font-semibold text-slate-800">
                          {item.source ||
                            "Website Brochure"}
                        </div>
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        <div className="font-semibold text-slate-800">
                          {item.downloadedAt
                            ? formatIndianDate(
                                item.downloadedAt,
                              )
                            : "-"}
                        </div>

                        <div className="mt-1 text-xs font-semibold text-[#C89B3C]">
                          {item.downloadedAt
                            ? formatIndianOnlyTime(
                                item.downloadedAt,
                              )
                            : "-"}
                        </div>

                        {item.createdAt && (
                          <div className="mt-1 text-[11px] text-slate-400">
                            Created:{" "}
                            {formatIndianDateTime(
                              item.createdAt,
                            )}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          {canDelete ? (
                            <button
                              type="button"
                              onClick={() =>
                                openDeleteModal(
                                  item,
                                )
                              }
                              className="inline-flex items-center gap-2 rounded-xl bg-red-100 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-200"
                            >
                              <Trash2
                                size={14}
                              />

                              Delete
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">
                              View only
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ),
                )
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    No brochure downloads found
                    for the selected search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <Trash2 size={28} />
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Delete Download?
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-600">
                Are you sure you want to
                delete the brochure request
                submitted by{" "}
                <span className="font-bold text-slate-900">
                  {deleteItem?.fullName}
                </span>
                ?
              </p>

              {deleteItem?.phoneNumber && (
                <p className="mt-2 text-sm font-semibold text-slate-700">
                  {deleteItem.phoneNumber}
                </p>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleting}
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Close
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting
                  ? "Deleting..."
                  : "Delete Record"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success / Error Message */}
      {messageModal.open && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
                  messageModal.type === "success"
                    ? "bg-emerald-100 text-emerald-600"
                    : messageModal.type ===
                        "warning"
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

                <p className="mt-1 text-sm leading-6 text-slate-500">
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

export default BrochureDownloadList;