import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const TablePagination = ({
  loading = false,
  page = 1,
  limit = 10,
  totalItems = 0,
  totalPages = 1,
  currentCount = 0,
  itemLabel = "items",
  hasPrevPage = false,
  hasNextPage = false,
  onPageChange,
  onLimitChange,
}) => {
  const safeLimit = Number(limit) || 10;
  const safeTotalItems = Number(totalItems) || 0;
  const safeTotalPages = Math.max(Number(totalPages) || 1, 1);
  const safePage = Math.min(Math.max(Number(page) || 1, 1), safeTotalPages);

  const startItem = safeTotalItems === 0 ? 0 : (safePage - 1) * safeLimit + 1;
  const endItem =
    safeTotalItems === 0
      ? 0
      : Math.min(startItem + currentCount - 1, safeTotalItems);

  return (
    <div className="flex w-full flex-col gap-4 rounded-[1.5rem] border border-[#E7E2D8] bg-[#FBF8F2] px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="text-sm font-bold text-[#0C1B3A]">
          Showing {startItem} - {endItem} of {safeTotalItems} {itemLabel}
        </p>

        <p className="mt-1 text-xs font-medium text-slate-500">
          Page {safePage} of {safeTotalPages}
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-500">
          Rows
          <select
            value={safeLimit}
            disabled={loading}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="h-10 rounded-2xl border border-[#E1D8C8] bg-white px-3 text-sm font-bold text-[#0C1B3A] outline-none transition focus:border-[#C89B3C] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </label>

        <div className="flex items-center gap-2 rounded-2xl border border-[#E1D8C8] bg-white p-1 shadow-sm">
          <button
            type="button"
            disabled={!hasPrevPage || loading}
            onClick={() => onPageChange(Math.max(safePage - 1, 1))}
            className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-bold text-slate-600 transition hover:bg-[#F6F1E8] hover:text-[#0C1B3A] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            Previous
          </button>

          <div className="flex h-10 min-w-[92px] items-center justify-center rounded-xl bg-[#0C1B3A] px-4 text-sm font-bold text-white shadow-sm">
            {safePage} / {safeTotalPages}
          </div>

          <button
            type="button"
            disabled={!hasNextPage || loading}
            onClick={() => onPageChange(Math.min(safePage + 1, safeTotalPages))}
            className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-bold text-slate-600 transition hover:bg-[#F6F1E8] hover:text-[#0C1B3A] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TablePagination;