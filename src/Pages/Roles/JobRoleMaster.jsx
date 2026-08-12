import React, { useEffect, useState } from "react";
import usePagePermission from "../../hooks/usePagePermission";
import TablePagination from "../../components/TablePagination";
import {
  getRoleMasters,
  getAccessPages,
  createRoleMaster,
  updateRoleMaster,
  deleteRoleMaster,
} from "../../api/roleMasterApi";
import {
  Search,
  Eye,
  SquarePen,
  Plus,
  Trash2,
  AlertTriangle,
  X,
} from "lucide-react";

const emptyForm = {
  role: "",
  permissions: [],
};

const defaultPagination = {
  page: 1,
  limit: 10,
  totalItems: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

const HIDDEN_ACCESS_PAGES = [
  "Follow Ups",
  "Call Follow-ups",
  "Call Follow Ups",
];

const ACCESS_LABEL_MAP = {
  "All Enquiries": "Call Enquiries",
};

const normalizeText = (value = "") => {
  return String(value).trim().toLowerCase();
};

const getAccessPageLabel = (page) => {
  return ACCESS_LABEL_MAP[page] || page;
};

const isHiddenAccessPage = (page) => {
  return HIDDEN_ACCESS_PAGES.some(
    (hiddenPage) => normalizeText(hiddenPage) === normalizeText(page),
  );
};

const normalizePermissions = (item) => {
  if (Array.isArray(item.permissions) && item.permissions.length > 0) {
    return item.permissions;
  }

  if (Array.isArray(item.accessList)) {
    return item.accessList.map((page) => ({
      page,
      view: true,
      add: true,
      edit: true,
      delete: true,
    }));
  }

  return [];
};

const normalizeRoleMaster = (item, index) => ({
  id: item._id || item.id || index + 1,
  role: item.role || "",
  accessList: Array.isArray(item.accessList) ? item.accessList : [],
  permissions: normalizePermissions(item),
});

const JobRoleMaster = () => {
  const { canView, canAdd, canEdit, canDelete } =
    usePagePermission("Job Role Master");

  const [roleMaster, setRoleMaster] = useState([]);
  const [accessPages, setAccessPages] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [pagination, setPagination] = useState(defaultPagination);

  const [summary, setSummary] = useState({
    totalRoles: 0,
  });

  const [loading, setLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("view");
  const [selectedRole, setSelectedRole] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRoleMaster = async () => {
    try {
      setLoading(true);

      const res = await getRoleMasters({
        page,
        limit,
        search: searchTerm,
      });

      const data = Array.isArray(res?.data?.roles)
        ? res.data.roles
        : Array.isArray(res?.roles)
          ? res.roles
          : Array.isArray(res?.data)
            ? res.data
            : [];

      setRoleMaster(data.map(normalizeRoleMaster));

      setPagination({
        ...defaultPagination,
        ...(res?.data?.pagination || {}),
      });

      if (res?.data?.summary) {
        setSummary(res.data.summary);
      }
    } catch (error) {
      console.error("Fetch role master error:", error);
      alert("Failed to load role master.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAccessPages = async () => {
    try {
      const res = await getAccessPages();
      const data = Array.isArray(res?.data) ? res.data : [];

      setAccessPages(data.filter((page) => !isHiddenAccessPage(page)));
    } catch (error) {
      console.error("Fetch access pages error:", error);
    }
  };

  useEffect(() => {
    fetchAccessPages();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRoleMaster();
    }, 400);

    return () => clearTimeout(timer);
  }, [page, limit, searchTerm]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, limit]);

  const makePermissionsFromPages = (pages) =>
    pages.map((page) => ({
      page,
      view: true,
      add: true,
      edit: true,
      delete: true,
    }));

  const openAddModal = () => {
    if (!canAdd) return;

    setSelectedRole(null);
    setFormData(emptyForm);
    setModalMode("add");
    setIsModalOpen(true);
  };

  const openViewModal = (item) => {
    if (!canView) return;

    setSelectedRole(item);
    setFormData({
      role: item.role || "",
      permissions: item.permissions || [],
    });
    setModalMode("view");
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    if (!canEdit) return;

    setSelectedRole(item);
    setFormData({
      role: item.role || "",
      permissions: item.permissions || [],
    });
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRole(null);
    setFormData(emptyForm);
  };

  const hasPageAccess = (page) => {
    return formData.permissions.some((item) => item.page === page);
  };

  const getPermissionValue = (page, key) => {
    const permission = formData.permissions.find((item) => item.page === page);
    return permission?.[key] || false;
  };

  const handlePageAccessChange = (page) => {
    setFormData((prev) => {
      const exists = prev.permissions.some((item) => item.page === page);

      if (exists) {
        return {
          ...prev,
          permissions: prev.permissions.filter((item) => item.page !== page),
        };
      }

      return {
        ...prev,
        permissions: [
          ...prev.permissions,
          {
            page,
            view: true,
            add: false,
            edit: false,
            delete: false,
          },
        ],
      };
    });
  };

  const handlePermissionChange = (page, key) => {
    setFormData((prev) => ({
      ...prev,
      permissions: prev.permissions.map((item) =>
        item.page === page
          ? {
              ...item,
              [key]: !item[key],
              view: key !== "view" ? true : !item[key],
            }
          : item,
      ),
    }));
  };

  const handleSelectAllAccess = () => {
    setFormData((prev) => ({
      ...prev,
      permissions: makePermissionsFromPages(accessPages),
    }));
  };

  const handleClearAccess = () => {
    setFormData((prev) => ({
      ...prev,
      permissions: [],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.role.trim()) {
      alert("Please enter role name.");
      return;
    }

    if (!formData.permissions.length) {
      alert("Please select at least one access.");
      return;
    }

    const accessList = formData.permissions.map((item) => item.page);

    const payload = {
      role: formData.role.trim(),
      accessList,
      permissions: formData.permissions,
    };

    try {
      if (modalMode === "add") {
        await createRoleMaster(payload);
      }

      if (modalMode === "edit" && selectedRole) {
        await updateRoleMaster(selectedRole.id, payload);
      }

      closeModal();
      await fetchRoleMaster();
    } catch (error) {
      console.error("Save role master error:", error);
      alert(error.response?.data?.message || "Failed to save role master.");
    }
  };

  const openDeleteModal = (item) => {
    if (!canDelete) return;

    setDeleteItem(item);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;

    setDeleteItem(null);
    setDeleteModalOpen(false);
  };

  const confirmDeleteRole = async () => {
    if (!deleteItem) return;

    try {
      setDeleting(true);
      await deleteRoleMaster(deleteItem.id);
      closeDeleteModal();
      await fetchRoleMaster();
    } catch (error) {
      console.error("Delete role master error:", error);
      alert(error.response?.data?.message || "Failed to delete role.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="w-full flex-1">
          <div className="flex min-h-[120px] w-full flex-col justify-center rounded-[2rem] bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#0C1B3A] p-8 text-white shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#C89B3C]">
              Shreyas One City
            </p>

            <h2 className="mt-3 text-4xl font-bold tracking-tight">
              Roles and Access
            </h2>
          </div>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white shadow-lg transition hover:bg-[#10264F]"
          >
            <Plus size={18} />
            Add Role
          </button>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">Total Roles</p>
          <h3 className="mt-3 text-2xl font-bold text-[#0C1B3A]">
            {summary.totalRoles}
          </h3>
          <p className="mt-2 text-sm text-slate-500">Created role names</p>
        </div>

        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">Access Options</p>
          <h3 className="mt-3 text-2xl font-bold text-[#0C1B3A]">
            {accessPages.length}
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            Available dashboard pages
          </p>
        </div>
      </div>

      <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-col gap-4">
          <div className="flex w-full items-center gap-3 rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3 md:max-w-md">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              placeholder="Search role name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
          </div>

          <TablePagination
            loading={loading}
            page={pagination.page}
            limit={limit}
            totalItems={pagination.totalItems}
            totalPages={pagination.totalPages}
            currentCount={roleMaster.length}
            itemLabel="roles"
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
                <th className="px-4 py-4 font-semibold">Role Name</th>
                <th className="px-4 py-4 font-semibold">Access List</th>
                <th className="rounded-r-2xl px-4 py-4 font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    Loading role master...
                  </td>
                </tr>
              ) : roleMaster.length > 0 ? (
                roleMaster.map((item, index) => (
                  <tr key={item.id} className="transition hover:bg-[#FBF8F2]">
                    <td className="px-4 py-4 text-sm font-medium text-slate-700">
                      #{(pagination.page - 1) * pagination.limit + index + 1}
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                      {item.role}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex max-w-2xl flex-wrap gap-2">
                        {item.permissions.length > 0 ? (
                          item.permissions.map((permission) => (
                            <span
                              key={permission.page}
                              className="rounded-full bg-[#C89B3C]/10 px-3 py-1 text-xs font-semibold text-[#8B671D]"
                            >
                              {getAccessPageLabel(permission.page)}{" "}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-slate-400">
                            No access selected
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {canView && (
                          <button
                            type="button"
                            onClick={() => openViewModal(item)}
                            className="inline-flex items-center gap-2 rounded-xl bg-sky-100 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-200"
                          >
                            <Eye size={14} />
                            View
                          </button>
                        )}

                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex items-center gap-2 rounded-xl bg-violet-100 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-200"
                          >
                            <SquarePen size={14} />
                            Edit
                          </button>
                        )}

                        {canDelete && (
                          <button
                            type="button"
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
                    colSpan="4"
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    No role master data found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-slate-900">
                {modalMode === "add"
                  ? "Add Role"
                  : modalMode === "edit"
                    ? "Edit Role Access"
                    : "View Role"}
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
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Role Name
                </label>

                <input
                  type="text"
                  value={formData.role}
                  disabled={modalMode === "view"}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      role: e.target.value,
                    }))
                  }
                  placeholder="Enter role name"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none disabled:bg-slate-100"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label className="block text-sm font-semibold text-slate-700">
                    Page Access & Permissions
                  </label>

                  {modalMode !== "view" && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleSelectAllAccess}
                        className="rounded-xl bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-700"
                      >
                        Select All
                      </button>

                      <button
                        type="button"
                        onClick={handleClearAccess}
                        className="rounded-xl bg-red-100 px-3 py-2 text-xs font-semibold text-red-700"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {accessPages.map((page) => {
                    const checked = hasPageAccess(page);

                    return (
                      <div
                        key={page}
                        className={`rounded-2xl border p-4 ${
                          checked
                            ? "border-emerald-200 bg-emerald-50"
                            : "border-slate-200 bg-slate-50"
                        }`}
                      >
                        <label className="flex cursor-pointer items-center gap-3 text-sm font-bold text-slate-700">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={modalMode === "view"}
                            onChange={() => handlePageAccessChange(page)}
                            className="h-4 w-4 accent-[#0C1B3A]"
                          />
                          {getAccessPageLabel(page)}{" "}
                        </label>

                        {checked && (
                          <div className="mt-3 grid gap-3 sm:grid-cols-4">
                            {["view", "add", "edit", "delete"].map((key) => (
                              <label
                                key={key}
                                className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold capitalize text-slate-700"
                              >
                                <input
                                  type="checkbox"
                                  checked={getPermissionValue(page, key)}
                                  disabled={modalMode === "view"}
                                  onChange={() =>
                                    handlePermissionChange(page, key)
                                  }
                                  className="h-4 w-4 accent-[#0C1B3A]"
                                />
                                {key}
                              </label>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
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
                    className="rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white"
                  >
                    {modalMode === "add" ? "Save Role" : "Update Access"}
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
                    Delete Role?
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
                  {deleteItem?.role}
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
                onClick={confirmDeleteRole}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 size={16} />
                {deleting ? "Deleting..." : "Delete Role"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobRoleMaster;
