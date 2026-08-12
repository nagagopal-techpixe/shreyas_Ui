import React, { useEffect, useMemo, useState } from "react";
import usePagePermission from "../../hooks/usePagePermission";
import TablePagination from "../../components/TablePagination";
import {
  getRoleUsers,
  createRoleUser,
  updateRoleUser,
  deleteRoleUser,
} from "../../api/roleUserApi";
import { getRoleMasters } from "../../api/roleMasterApi";
import {
  Search,
  Filter,
  Eye,
  EyeOff,
  SquarePen,
  Trash2,
  ShieldCheck,
  KeyRound,
  UserRound,
  LockKeyhole,
  BadgeCheck,
  AlertTriangle,
  X,
} from "lucide-react";

const emptyForm = {
  employeeName: "",
  employeeId: "",
  role: "",
  access: "",
  username: "",
  password: "",
};

const defaultPagination = {
  page: 1,
  limit: 10,
  totalItems: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

const normalizeRoleUser = (item, index) => ({
  id: item._id || item.id || index + 1,
  employeeName: item.employeeName || "",
  employeeId: item.employeeId || "",
  role: item.role || "",
  access: Array.isArray(item.access)
    ? item.access.join(", ")
    : Array.isArray(item.accessList)
      ? item.accessList.join(", ")
      : item.access || "",
  username: item.username || "",
  password: item.password || "",
});

const normalizeRoleMaster = (item, index) => ({
  id: item._id || item.id || index + 1,
  role: item.role || "",
  accessList: Array.isArray(item.accessList)
    ? item.accessList
    : typeof item.access === "string"
      ? item.access.split(",").map((page) => page.trim())
      : [],
});

const RoleList = () => {
  const { canView, canAdd, canEdit, canDelete } =
    usePagePermission("Job Roles");

  const [roles, setRoles] = useState([]);
  const [roleMaster, setRoleMaster] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [accessFilter, setAccessFilter] = useState("All Access");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [pagination, setPagination] = useState(defaultPagination);

  const [summary, setSummary] = useState({
    totalRoleUsers: 0,
    accessTypes: 0,
  });

  const [loading, setLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedRole, setSelectedRole] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);

  const [messageBox, setMessageBox] = useState({
    type: "",
    text: "",
  });

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRoleMaster = async () => {
    const res = await getRoleMasters({
      page: 1,
      limit: 100,
      search: "",
    });

    const data = Array.isArray(res?.data?.roles)
      ? res.data.roles
      : Array.isArray(res?.roles)
        ? res.roles
        : Array.isArray(res?.data)
          ? res.data
          : [];

    setRoleMaster(data.map(normalizeRoleMaster));
  };

  const fetchRoleUsers = async () => {
    try {
      setLoading(true);

      const [roleUsersRes, roleMasterRes] = await Promise.all([
        getRoleUsers({
          page,
          limit,
          search: searchTerm,
          access: accessFilter,
        }),
        getRoleMasters({
          page: 1,
          limit: 100,
          search: "",
        }),
      ]);

      const roleUsersData = Array.isArray(roleUsersRes?.data?.roleUsers)
        ? roleUsersRes.data.roleUsers
        : Array.isArray(roleUsersRes?.roleUsers)
          ? roleUsersRes.roleUsers
          : Array.isArray(roleUsersRes?.data)
            ? roleUsersRes.data
            : [];

      const roleMasterData = Array.isArray(roleMasterRes?.data?.roles)
        ? roleMasterRes.data.roles
        : Array.isArray(roleMasterRes?.roles)
          ? roleMasterRes.roles
          : Array.isArray(roleMasterRes?.data)
            ? roleMasterRes.data
            : [];

      setRoles(roleUsersData.map(normalizeRoleUser));
      setRoleMaster(roleMasterData.map(normalizeRoleMaster));

      setPagination({
        ...defaultPagination,
        ...(roleUsersRes?.data?.pagination || {}),
      });

      if (roleUsersRes?.data?.summary) {
        setSummary(roleUsersRes.data.summary);
      }
    } catch (error) {
      console.error("Fetch role users error:", error);
      alert(error.response?.data?.message || "Failed to load role users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRoleUsers();
    }, 400);

    return () => clearTimeout(timer);
  }, [page, limit, searchTerm, accessFilter]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, accessFilter, limit]);

  const getAccessByRole = (roleName) => {
    const selectedMasterRole = roleMaster.find(
      (item) => item.role === roleName,
    );

    return selectedMasterRole?.accessList?.length
      ? selectedMasterRole.accessList.join(", ")
      : "";
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setSelectedRole(null);
  };

  const openAddModal = async () => {
    if (!canAdd) {
      alert("You don't have permission to add role users.");
      return;
    }

    resetForm();
    setModalMode("add");
    setIsModalOpen(true);

    if (!roleMaster.length) {
      await fetchRoleMaster();
    }
  };

  const openViewModal = (roleItem) => {
    if (!canView) {
      alert("You don't have permission to view role users.");
      return;
    }

    setSelectedRole(roleItem);
    setFormData({
      employeeName: roleItem.employeeName || "",
      employeeId: roleItem.employeeId || "",
      role: roleItem.role || "",
      access: roleItem.access || "",
      username: roleItem.username || "",
      password: roleItem.password || "",
    });
    setModalMode("view");
    setIsModalOpen(true);
  };

  const openEditModal = (roleItem) => {
    if (!canEdit) {
      alert("You don't have permission to edit role users.");
      return;
    }

    setSelectedRole(roleItem);
    setFormData({
      employeeName: roleItem.employeeName || "",
      employeeId: roleItem.employeeId || "",
      role: roleItem.role || "",
      access: roleItem.access || "",
      username: roleItem.username || "",
      password: "",
    });
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setShowPassword(false);

    setMessageBox({
      type: "",
      text: "",
    });

    resetForm();
  };

  const openDeleteModal = (item) => {
    if (!canDelete) {
      alert("You don't have permission to delete role users.");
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

  const confirmDeleteRoleUser = async () => {
    if (!deleteItem) return;

    try {
      setDeleting(true);
      await deleteRoleUser(deleteItem.id);
      closeDeleteModal();
      await fetchRoleUsers();
    } catch (error) {
      console.error("Delete role user error:", error);
      alert(error.response?.data?.message || "Failed to delete role user.");
    } finally {
      setDeleting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "role") {
      const roleBasedAccess = getAccessByRole(value);

      setFormData((prev) => ({
        ...prev,
        role: value,
        access: roleBasedAccess,
      }));

      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessageBox({
      type: "",
      text: "",
    });

    if (
      !formData.employeeName.trim() ||
      !formData.employeeId.trim() ||
      !formData.role.trim() ||
      !formData.access.trim() ||
      !formData.username.trim()
    ) {
      setMessageBox({
        type: "error",
        text: "Please fill Employee Name, Employee ID, Role Name, Access Type and Username.",
      });
      return;
    }

    if (modalMode === "add" && !formData.password.trim()) {
      setMessageBox({
        type: "error",
        text: "Please enter password.",
      });
      return;
    }

    const employeeIdExists = roles.some(
      (item) =>
        item.employeeId?.toLowerCase() ===
          formData.employeeId.trim().toLowerCase() &&
        item.id !== selectedRole?.id,
    );

    if (employeeIdExists) {
      setMessageBox({
        type: "error",
        text: "Duplicate Employee ID. Please use another Employee ID.",
      });
      return;
    }

    const usernameExists = roles.some(
      (item) =>
        item.username?.toLowerCase() ===
          formData.username.trim().toLowerCase() &&
        item.id !== selectedRole?.id,
    );

    if (usernameExists) {
      setMessageBox({
        type: "error",
        text: "Username already exists. Please use another username.",
      });
      return;
    }

    const payload = {
      employeeName: formData.employeeName.trim(),
      employeeId: formData.employeeId.trim(),
      role: formData.role.trim(),
      access: formData.access.trim(),
      username: formData.username.trim(),
    };

    if (formData.password.trim()) {
      payload.password = formData.password.trim();
    }

    try {
      if (modalMode === "add") {
        await createRoleUser(payload);
      }

      if (modalMode === "edit" && selectedRole) {
        await updateRoleUser(selectedRole.id, payload);
      }

      closeModal();
      await fetchRoleUsers();
    } catch (error) {
      console.error("Save role user error:", error);
      setMessageBox({
        type: "error",
        text: error.response?.data?.message || "Failed to save role user.",
      });
    }
  };

  const accessOptions = useMemo(() => {
    const uniqueAccess = [
      ...new Set(roles.map((item) => item.access).filter(Boolean)),
    ];

    return ["All Access", ...uniqueAccess];
  }, [roles]);

  const summaryCards = [
    {
      id: 1,
      title: "Total Role Users",
      value: summary.totalRoleUsers,
      subtitle: "Created login users",
      icon: ShieldCheck,
      iconWrap: "bg-[#0C1B3A]/10 text-[#0C1B3A]",
    },
    {
      id: 2,
      title: "Access Types",
      value: summary.accessTypes,
      subtitle: "Unique access groups",
      icon: KeyRound,
      iconWrap: "bg-[#C89B3C]/10 text-[#C89B3C]",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="w-full flex-1">
          <div className="flex min-h-[120px] w-full flex-col justify-center rounded-[2rem] bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#0C1B3A] p-8 text-white shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#C89B3C]">
              Shreyas One City
            </p>

            <h2 className="mt-3 text-4xl font-bold tracking-tight">
              Employees & Roles
            </h2>
          </div>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={openAddModal}
            className="rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-[#10264F]"
          >
            + Add Role User
          </button>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-2">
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
          <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex w-full flex-col gap-3 md:flex-row">
              <div className="flex w-full items-center gap-3 rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3 md:max-w-md">
                <Search size={18} className="text-slate-400" />

                <input
                  type="text"
                  placeholder="Search employee, role or username..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#E7E2D8] bg-[#F8F5EF] px-4 py-3">
                <Filter size={18} className="text-slate-400" />

                <select
                  value={accessFilter}
                  onChange={(e) => setAccessFilter(e.target.value)}
                  className="bg-transparent text-sm text-slate-700 outline-none"
                >
                  {accessOptions.map((access, index) => (
                    <option key={index} value={access}>
                      {access}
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
            currentCount={roles.length}
            itemLabel="role users"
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
                <th className="px-4 py-4 font-semibold">Employee ID</th>
                <th className="px-4 py-4 font-semibold">Employee Name</th>
                <th className="px-4 py-4 font-semibold">Role Name</th>
                <th className="px-4 py-4 font-semibold">Username</th>
                <th className="px-4 py-4 font-semibold">Password</th>
                <th className="px-4 py-4 font-semibold">Access Type</th>
                <th className="rounded-r-2xl px-4 py-4 font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="8"
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    Loading role users...
                  </td>
                </tr>
              ) : roles.length > 0 ? (
                roles.map((item, index) => (
                  <tr key={item.id} className="transition hover:bg-[#FBF8F2]">
                    <td className="px-4 py-4 text-sm font-medium text-slate-700">
                      #{(pagination.page - 1) * pagination.limit + index + 1}
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold text-[#0C1B3A]">
                      {item.employeeId || "-"}
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                      {item.employeeName || "-"}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      {item.role || "-"}
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold text-[#0C1B3A]">
                      {item.username || "-"}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      ••••••
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex max-w-xl flex-wrap gap-2">
                        {item.access
                          ? item.access.split(",").map((accessItem) => (
                              <span
                                key={accessItem.trim()}
                                className="rounded-full bg-[#C89B3C]/10 px-3 py-1 text-xs font-semibold text-[#8B671D]"
                              >
                                {accessItem.trim()}
                              </span>
                            ))
                          : "-"}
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
                    colSpan="8"
                    className="px-4 py-8 text-center text-sm text-slate-500"
                  >
                    No role users found. Create Role Names and Access Types
                    first, then add users here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-slate-900">
                {modalMode === "add" && "Add Role User"}
                {modalMode === "edit" && "Edit Role User"}
                {modalMode === "view" && "View Role User"}
              </h3>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl px-3 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              autoComplete="off"
              className="space-y-5"
            >
              {messageBox.text && (
                <div
                  className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
                    messageBox.type === "error"
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {messageBox.text}
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <UserRound size={16} />
                    Employee Name
                  </label>

                  <input
                    type="text"
                    name="employeeName"
                    value={formData.employeeName}
                    onChange={handleChange}
                    disabled={modalMode === "view"}
                    placeholder="Ex: Ramesh Kumar"
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <BadgeCheck size={16} />
                    Employee ID
                  </label>

                  <input
                    type="text"
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={handleChange}
                    disabled={modalMode === "view"}
                    placeholder="Ex: EMP001"
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Role Name
                  </label>

                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    disabled={modalMode === "view"}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
                  >
                    <option value="">Select Role From Master</option>

                    {roleMaster.map((item) => (
                      <option key={item.id} value={item.role}>
                        {item.role}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Access Type
                  </label>

                  <textarea
                    name="access"
                    value={formData.access}
                    readOnly
                    disabled={modalMode === "view"}
                    placeholder="Access will auto-fill based on selected role"
                    rows={3}
                    className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <UserRound size={16} />
                    Username
                  </label>

                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    disabled={modalMode === "view"}
                    placeholder="Ex: saleshead"
                    autoComplete="new-username"
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <LockKeyhole size={16} />
                    Password
                  </label>

                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      disabled={modalMode === "view"}
                      placeholder={
                        modalMode === "edit"
                          ? "Leave blank to keep old password"
                          : "Enter password"
                      }
                      autoComplete="new-password"
                      className="w-full rounded-2xl border border-slate-200 px-4 py-3 pr-12 outline-none disabled:bg-slate-100"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#0C1B3A]"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-2xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Close
                </button>

                {modalMode !== "view" && (
                  <button
                    type="submit"
                    className="rounded-2xl bg-[#0C1B3A] px-5 py-3 font-semibold text-white transition hover:bg-[#10264F]"
                  >
                    {modalMode === "add"
                      ? "Save Role User"
                      : "Update Role User"}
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
                    Delete Role User?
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
                  {deleteItem?.employeeName || "this role user"}
                </span>
                ?
              </p>

              <p className="mt-2 text-xs font-semibold text-slate-400">
                Employee ID: {deleteItem?.employeeId || "-"}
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
                onClick={confirmDeleteRoleUser}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 size={16} />
                {deleting ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleList;