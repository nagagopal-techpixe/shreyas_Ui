import React, { useEffect, useState } from "react";

import {
  Cloud,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";

import {
  ConfirmDialog,
  Field,
  Input,
  Modal,
  PageHeader,
  Toast,
} from "./GatewayShared";

import {
  createWhatsAppGateway,
  deleteWhatsAppGateway,
  getWhatsAppGateways,
  setDefaultWhatsAppGateway,
  testSavedWhatsAppGateway,
  testWhatsAppGatewayConfig,
  updateWhatsAppGateway,
} from "../../api/whatsAppGatewayApi";

const defaultForm = {
  businessPortfolioName: "",
  userAccessToken: "",
  phoneNumberId: "",
  whatsappBusinessAccountId: "",
};

const WhatsAppCloudApis = () => {
  const [gateways, setGateways] = useState([]);
  const [form, setForm] = useState(defaultForm);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testingId, setTestingId] = useState("");
  const [testingModal, setTestingModal] = useState(false);

  const [toast, setToast] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const showToast = (type, title, message = "") => {
    setToast({
      type,
      title,
      message,
    });

    window.setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const getErrorMessage = (error, fallback) => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      fallback
    );
  };

  const fetchGateways = async () => {
    try {
      setLoading(true);

      const result = await getWhatsAppGateways();

      setGateways(
        Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result)
            ? result
            : [],
      );
    } catch (error) {
      console.error("WhatsApp gateways load failed:", error);

      showToast(
        "error",
        "Load failed",
        getErrorMessage(
          error,
          "Failed to load WhatsApp gateways.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGateways();
  }, []);

  const updateField = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...defaultForm });
    setIsModalOpen(true);
  };

  const openEditModal = (gateway) => {
    setEditingId(gateway._id);

    setForm({
      businessPortfolioName:
        gateway.businessPortfolioName || "",

      userAccessToken: "",

      phoneNumberId:
        gateway.phoneNumberId || "",

      whatsappBusinessAccountId:
        gateway.whatsappBusinessAccountId || "",
    });

    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving || testingModal) return;

    setIsModalOpen(false);
    setEditingId(null);
    setForm({ ...defaultForm });
  };

  const validateForm = ({
    requireToken = !editingId,
  } = {}) => {
    if (!form.businessPortfolioName.trim()) {
      return "Business Portfolio Name is required.";
    }

    if (requireToken && !form.userAccessToken.trim()) {
      return "User Access Token is required.";
    }

    if (!form.phoneNumberId.trim()) {
      return "Phone Number ID is required.";
    }

    if (!form.whatsappBusinessAccountId.trim()) {
      return "WhatsApp Business Account ID is required.";
    }

    return "";
  };

  const buildPayload = () => {
    const payload = {
      businessPortfolioName:
        form.businessPortfolioName.trim(),

      phoneNumberId:
        form.phoneNumberId.trim(),

      whatsappBusinessAccountId:
        form.whatsappBusinessAccountId.trim(),

      isActive: true,
    };

    if (form.userAccessToken.trim()) {
      payload.userAccessToken =
        form.userAccessToken.trim();
    }

    return payload;
  };

  const saveGateway = async () => {
    const validationError = validateForm();

    if (validationError) {
      showToast(
        "warning",
        "Required fields missing",
        validationError,
      );

      return;
    }

    try {
      setSaving(true);

      const payload = buildPayload();

      if (editingId) {
        await updateWhatsAppGateway(editingId, payload);

        showToast(
          "success",
          "Gateway updated",
          "WhatsApp Cloud API gateway updated successfully.",
        );
      } else {
        await createWhatsAppGateway(payload);

        showToast(
          "success",
          "Gateway created",
          "WhatsApp Cloud API gateway created successfully.",
        );
      }

      closeModal();
      await fetchGateways();
    } catch (error) {
      console.error("WhatsApp gateway save failed:", error);

      showToast(
        "error",
        "Save failed",
        getErrorMessage(
          error,
          "Failed to save WhatsApp gateway.",
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  const testModalGateway = async () => {
    try {
      setTestingModal(true);

      if (editingId && !form.userAccessToken.trim()) {
        await testSavedWhatsAppGateway(editingId);
      } else {
        const validationError = validateForm({
          requireToken: true,
        });

        if (validationError) {
          showToast(
            "warning",
            "Required fields missing",
            validationError,
          );

          return;
        }

        await testWhatsAppGatewayConfig(buildPayload());
      }

      showToast(
        "success",
        "Connection successful",
        "WhatsApp Cloud API credentials verified successfully.",
      );

      await fetchGateways();
    } catch (error) {
      console.error("WhatsApp gateway test failed:", error);

      showToast(
        "error",
        "Connection failed",
        getErrorMessage(
          error,
          "WhatsApp Cloud API connection failed.",
        ),
      );
    } finally {
      setTestingModal(false);
    }
  };

  const testSavedGateway = async (id) => {
    try {
      setTestingId(id);

      await testSavedWhatsAppGateway(id);

      showToast(
        "success",
        "Connection successful",
        "Saved WhatsApp Cloud API gateway verified successfully.",
      );

      await fetchGateways();
    } catch (error) {
      console.error("Saved WhatsApp gateway test failed:", error);

      showToast(
        "error",
        "Connection failed",
        getErrorMessage(
          error,
          "WhatsApp Cloud API connection failed.",
        ),
      );
    } finally {
      setTestingId("");
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await setDefaultWhatsAppGateway(id);

      showToast(
        "success",
        "Default updated",
        "Default WhatsApp gateway updated successfully.",
      );

      await fetchGateways();
    } catch (error) {
      showToast(
        "error",
        "Update failed",
        getErrorMessage(
          error,
          "Failed to set default WhatsApp gateway.",
        ),
      );
    }
  };

  const confirmDeleteGateway = async () => {
    if (!deleteTarget?._id) return;

    try {
      setDeleting(true);

      await deleteWhatsAppGateway(deleteTarget._id);

      setDeleteTarget(null);

      showToast(
        "success",
        "Gateway deleted",
        "WhatsApp gateway deleted successfully.",
      );

      await fetchGateways();
    } catch (error) {
      showToast(
        "error",
        "Delete failed",
        getErrorMessage(
          error,
          "Failed to delete WhatsApp gateway.",
        ),
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F1E8]">
      <Toast
        toast={toast}
        onClose={() => setToast(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete WhatsApp gateway?"
        message={`Are you sure you want to delete "${
          deleteTarget?.businessPortfolioName ||
          "this gateway"
        }"? This action cannot be undone.`}
        confirmText="Delete Gateway"
        cancelText="Cancel"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteGateway}
      />

      <div className="space-y-6">
        <PageHeader
          title="WhatsApp Cloud APIs"
          description="Connect Meta WhatsApp Cloud API using access token, Phone Number ID and WhatsApp Business Account ID."
        />

        <section className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#FFF3C4] text-[#0C1B3A]">
                <Cloud size={22} />
              </span>

              <div>
                <h2 className="text-xl font-black text-[#0C1B3A]">
                  WhatsApp Cloud API
                </h2>

                <p className="text-sm font-medium text-slate-500">
                  Add and test WhatsApp Business API credentials.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0C1B3A] px-5 py-3 text-sm font-bold text-white hover:bg-[#10264F]"
            >
              <Plus size={18} />
              Add WhatsApp API
            </button>
          </div>
        </section>

        <section className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h3 className="text-lg font-black text-[#0C1B3A]">
              WhatsApp Cloud APIs
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {gateways.length} gateway
              {gateways.length === 1 ? "" : "s"} found
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-[1050px] w-full text-left">
              <thead>
                <tr className="border-y border-blue-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-blue-700">
                  <th className="px-4 py-4">
                    Portfolio
                  </th>

                  <th className="px-4 py-4">
                    Phone Number
                  </th>

                  <th className="px-4 py-4">
                    WABA ID
                  </th>

                  <th className="px-4 py-4">
                    API Version
                  </th>

                  <th className="px-4 py-4">
                    Default
                  </th>

                  <th className="px-4 py-4">
                    Status
                  </th>

                  <th className="px-4 py-4">
                    Last Test
                  </th>

                  <th className="px-4 py-4">
                    Options
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-4 py-10 text-center text-sm text-slate-500"
                    >
                      Loading WhatsApp gateways...
                    </td>
                  </tr>
                ) : gateways.length === 0 ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-4 py-10 text-center text-sm text-slate-500"
                    >
                      No WhatsApp Cloud API gateways found.
                    </td>
                  </tr>
                ) : (
                  gateways.map((gateway) => (
                    <tr
                      key={gateway._id}
                      className="hover:bg-[#FBF8F2]"
                    >
                      <td className="px-4 py-4">
                        <p className="font-bold text-[#0C1B3A]">
                          {gateway.businessPortfolioName}
                        </p>

                        {gateway.verifiedName && (
                          <p className="mt-1 text-xs text-slate-500">
                            {gateway.verifiedName}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        <p>{gateway.phoneNumberId}</p>

                        {gateway.displayPhoneNumber && (
                          <p className="mt-1 text-xs font-semibold text-emerald-700">
                            {gateway.displayPhoneNumber}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {gateway.whatsappBusinessAccountId}
                      </td>

                      <td className="px-4 py-4 text-sm font-semibold text-slate-600">
                        {gateway.graphApiVersion || "-"}
                      </td>

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() =>
                            !gateway.isDefault &&
                            handleSetDefault(gateway._id)
                          }
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${
                            gateway.isDefault
                              ? "bg-amber-100 text-amber-700"
                              : "bg-slate-100 text-slate-600 hover:bg-amber-50"
                          }`}
                        >
                          <Star size={13} />

                          {gateway.isDefault
                            ? "Default"
                            : "Set Default"}
                        </button>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                            gateway.isActive
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {gateway.isActive
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                            gateway.lastTestStatus === "SUCCESS"
                              ? "bg-emerald-100 text-emerald-700"
                              : gateway.lastTestStatus === "FAILED"
                                ? "bg-red-100 text-red-700"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {gateway.lastTestStatus || "NOT TESTED"}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              testSavedGateway(gateway._id)
                            }
                            disabled={testingId === gateway._id}
                            className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                          >
                            {testingId === gateway._id
                              ? "Testing..."
                              : "Test"}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              openEditModal(gateway)
                            }
                            className="rounded-xl bg-violet-50 p-2 text-violet-700 hover:bg-violet-100"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget(gateway)
                            }
                            className="rounded-xl bg-red-50 p-2 text-red-600 hover:bg-red-100"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {isModalOpen && (
        <Modal
          title={
            editingId
              ? "Edit WhatsApp Cloud API"
              : "Add WhatsApp Cloud API"
          }
          onClose={closeModal}
          onSave={saveGateway}
          onTest={testModalGateway}
          saving={saving}
          testing={testingModal}
          showTestButton
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field
              label="Business Portfolio Name"
              required
              className="md:col-span-2"
            >
              <Input
                name="whatsapp_business_portfolio"
                value={form.businessPortfolioName}
                onChange={(event) =>
                  updateField(
                    "businessPortfolioName",
                    event.target.value,
                  )
                }
                placeholder="Example: Shreyas One City"
              />
            </Field>

            <Field
              label={
                editingId
                  ? "User Access Token (leave empty to keep current token)"
                  : "User Access Token"
              }
              required={!editingId}
              className="md:col-span-2"
            >
              <Input
                type="password"
                name="whatsapp_new_access_token"
                autoComplete="new-password"
                value={form.userAccessToken}
                onChange={(event) =>
                  updateField(
                    "userAccessToken",
                    event.target.value,
                  )
                }
                placeholder={
                  editingId
                    ? "Enter only to replace current token"
                    : "Enter Meta User Access Token"
                }
              />
            </Field>

            <Field label="Phone Number ID" required>
              <Input
                name="whatsapp_phone_number_id"
                value={form.phoneNumberId}
                onChange={(event) =>
                  updateField(
                    "phoneNumberId",
                    event.target.value,
                  )
                }
                placeholder="Enter Phone Number ID"
              />
            </Field>

            <Field
              label="WhatsApp Business Account ID"
              required
            >
              <Input
                name="whatsapp_business_account_id"
                value={form.whatsappBusinessAccountId}
                onChange={(event) =>
                  updateField(
                    "whatsappBusinessAccountId",
                    event.target.value,
                  )
                }
                placeholder="Enter WABA ID"
              />
            </Field>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default WhatsAppCloudApis;