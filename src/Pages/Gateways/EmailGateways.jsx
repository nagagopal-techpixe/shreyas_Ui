import React, { useEffect, useState } from "react";
import { Mail, Pencil, Plus, Star, Trash2 } from "lucide-react";
import {
  Field,
  Input,
  Select,
  Modal,
  PageHeader,
  Toast,
  ConfirmDialog,
} from "./GatewayShared";
import {
  createEmailGateway,
  deleteEmailGateway,
  getEmailGateways,
  setDefaultEmailGateway,
  testEmailGatewayConfig,
  testSavedEmailGateway,
  updateEmailGateway,
} from "../../api/emailGatewayApi";

const defaultForm = {
  gatewayName: "",
  gatewayType: "",
  host: "",
  driver: "",
  port: "",
  encryption: "",
  username: "",
  password: "",
  fromEmail: "",
  fromName: "",
  isActive: true,
};

const EmailGateways = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [gateways, setGateways] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState("");
  const [testEmail, setTestEmail] = useState("");

  const [toast, setToast] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const showToast = (type, title, message = "") => {
    setToast({ type, title, message });

    window.setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const getErrorMessage = (err, fallback) => {
    return err.response?.data?.message || err.message || fallback;
  };

  const fetchGateways = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getEmailGateways();

      setGateways(result.data || []);
    } catch (err) {
      console.error("Fetch email gateways failed:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch email gateways",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGateways();
  }, []);

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const getEditingGateway = () => {
    if (!editingId) return null;

    return gateways.find((gateway) => gateway._id === editingId) || null;
  };

  const validateForm = () => {
    if (
      !form.gatewayName.trim() ||
      !form.gatewayType ||
      !form.host.trim() ||
      !form.port ||
      !form.encryption ||
      !form.username.trim() ||
      (!editingId && !form.password)
    ) {
      return "Please fill all required fields.";
    }

    if (Number(form.port) < 1 || Number(form.port) > 65535) {
      return "Port must be between 1 and 65535.";
    }

    const currentGateway = getEditingGateway();

    if (currentGateway?.isDefault && form.isActive === false) {
      return "Default gateway cannot be inactive. Set another gateway as default first.";
    }

    if (!editingId && gateways.length === 0 && form.isActive === false) {
      return "First gateway must be active because it becomes the default gateway.";
    }

    return "";
  };

  const buildPayload = () => {
    const currentGateway = getEditingGateway();
    const payload = {
      gatewayName: form.gatewayName.trim(),
      gatewayType: form.gatewayType,
      host: form.host.trim(),
      driver: form.driver.trim() || "nodemailer",
      port: Number(form.port),
      encryption: form.encryption,
      username: form.username.trim(),
      fromEmail: form.fromEmail.trim() || form.username.trim(),
      fromName: form.fromName.trim() || "Shreyas One City",
      isActive: form.isActive !== false,
      isDefault: editingId
        ? Boolean(currentGateway?.isDefault)
        : gateways.length === 0,
    };

    if (form.password) {
      payload.password = form.password;
    }

    return payload;
  };

  const saveGateway = async () => {
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = buildPayload();

      if (editingId) {
        await updateEmailGateway(editingId, payload);

        showToast(
          "success",
          "Gateway updated",
          "Email gateway updated successfully.",
        );
      } else {
        await createEmailGateway(payload);

        showToast(
          "success",
          "Gateway saved",
          "Email gateway saved successfully.",
        );
      }

      setIsModalOpen(false);
      setEditingId(null);
      setForm({ ...defaultForm });
      await fetchGateways();
    } catch (err) {
      console.error("Save email gateway failed:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to save email gateway",
      );
    } finally {
      setSaving(false);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setError("");
    setForm({ ...defaultForm });
    setIsModalOpen(true);
  };

  const openEditModal = (gateway) => {
    setEditingId(gateway._id);
    setError("");

    setForm({
      gatewayName: gateway.gatewayName || "",
      gatewayType: gateway.gatewayType || "",
      host: gateway.host || "",
      driver: gateway.driver || "",
      port: gateway.port || "",
      encryption: gateway.encryption || "",
      username: gateway.username || "",
      password: "",
      fromEmail: gateway.fromEmail || "",
      fromName: gateway.fromName || "",
      isActive: gateway.isActive !== false,
    });
    setIsModalOpen(true);
  };

  const handleDeleteGateway = (gateway) => {
    setDeleteTarget(gateway);
  };

  const confirmDeleteGateway = async () => {
    if (!deleteTarget?._id) return;

    try {
      setDeleting(true);

      await deleteEmailGateway(deleteTarget._id);

      showToast(
        "success",
        "Gateway deleted",
        "Email gateway deleted successfully.",
      );

      setDeleteTarget(null);
      await fetchGateways();
    } catch (err) {
      showToast(
        "error",
        "Delete failed",
        getErrorMessage(err, "Failed to delete email gateway"),
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStatus = async (gateway) => {
    const nextStatus = !gateway.isActive;

    if (gateway.isDefault && nextStatus === false) {
      showToast(
        "warning",
        "Default gateway",
        "Default gateway cannot be inactive. Set another gateway as default first.",
      );
      return;
    }

    try {
      await updateEmailGateway(gateway._id, {
        gatewayName: gateway.gatewayName,
        gatewayType: gateway.gatewayType || "SMTP",
        host: gateway.host,
        driver: gateway.driver || "nodemailer",
        port: Number(gateway.port),
        encryption: gateway.encryption,
        username: gateway.username,
        fromEmail: gateway.fromEmail || gateway.username,
        fromName: gateway.fromName || "Shreyas One City",
        isActive: nextStatus,
        isDefault: Boolean(gateway.isDefault),
      });

      showToast(
        "success",
        nextStatus ? "Gateway activated" : "Gateway deactivated",
        nextStatus
          ? "Email gateway is now active."
          : "Email gateway is now inactive.",
      );

      await fetchGateways();
    } catch (err) {
      showToast(
        "error",
        "Status update failed",
        getErrorMessage(err, "Failed to update gateway status"),
      );
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await setDefaultEmailGateway(id);

      showToast(
        "success",
        "Default updated",
        "Default email gateway updated successfully.",
      );

      await fetchGateways();
    } catch (err) {
      showToast(
        "error",
        "Update failed",
        getErrorMessage(err, "Failed to set default gateway"),
      );
    }
  };
  const handleTestSavedGateway = async (id) => {
    if (!testEmail.trim()) {
      showToast(
        "warning",
        "Test email required",
        "Please enter test email address.",
      );
      return;
    }

    try {
      setTesting(true);

      await testSavedEmailGateway(id, testEmail.trim());

      showToast(
        "success",
        "Test email sent",
        `Test email sent successfully to ${testEmail}.`,
      );

      await fetchGateways();
    } catch (err) {
      showToast(
        "error",
        "Gateway test failed",
        getErrorMessage(err, "Gateway test failed"),
      );
    } finally {
      setTesting(false);
    }
  };

  const handleTestUnsavedGateway = async () => {
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    if (!testEmail.trim()) {
      setError("Please enter test email address.");
      return;
    }

    try {
      setTesting(true);
      setError("");

      await testEmailGatewayConfig({
        ...buildPayload(),
        password: form.password,
        testEmail: testEmail.trim(),
      });

      showToast(
        "success",
        "Test email sent",
        `Test email sent successfully to ${testEmail}.`,
      );
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Gateway test failed",
      );
    } finally {
      setTesting(false);
    }
  };
  return (
    <div className="min-h-screen bg-[#F6F1E8]">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete email gateway?"
        message={`Are you sure you want to delete "${
          deleteTarget?.gatewayName || "this gateway"
        }"? This action cannot be undone.`}
        confirmText="Delete Gateway"
        cancelText="Cancel"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteGateway}
      />
      <div className="space-y-6">
        <PageHeader
          title="Email Gateways"
          description="Configure SMTP email gateways for lead follow-up, notifications, and automated email communication."
        />

        <section className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#FFF3C4] text-[#0C1B3A]">
                <Mail size={22} />
              </span>

              <div>
                <h2 className="text-xl font-black text-[#0C1B3A]">
                  SMTP Email Gateway
                </h2>
                <p className="text-sm font-medium text-slate-500">
                  Add Gmail SMTP, business mail SMTP, or custom SMTP server.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0C1B3A] px-5 py-3 text-sm font-bold text-white"
            >
              <Plus size={18} />
              Add Email Gateway
            </button>
          </div>
        </section>

        <section className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-lg font-black text-[#0C1B3A]">
                Email Gateways
              </h3>
              <p className="mt-1 text-sm font-medium text-slate-500">
                {gateways.length} gateway{gateways.length === 1 ? "" : "s"}{" "}
                found
              </p>
            </div>

            <div className="flex overflow-hidden rounded-2xl border border-[#E7E2D8] bg-[#FBF8F2] shadow-sm">
              <input
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="Type test email address"
                className="min-w-[260px] bg-transparent px-4 py-3 text-sm font-medium text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Loading...
            </p>
          ) : gateways.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No Data Found
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-y bg-slate-50 text-blue-600">
                  <tr>
                    <th className="px-5 py-4">Gateway Name</th>
                    <th className="px-5 py-4">Host</th>
                    <th className="px-5 py-4">Port</th>
                    <th className="px-5 py-4">Encryption</th>
                    <th className="px-5 py-4">Default</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Option</th>
                  </tr>
                </thead>

                <tbody>
                  {gateways.map((gateway) => (
                    <tr key={gateway._id} className="border-b">
                      <td className="px-5 py-4 font-bold text-slate-800">
                        {gateway.gatewayName}
                      </td>

                      <td className="px-5 py-4">{gateway.host}</td>

                      <td className="px-5 py-4">{gateway.port}</td>

                      <td className="px-5 py-4">{gateway.encryption}</td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleSetDefault(gateway._id)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                            gateway.isDefault
                              ? "bg-[#FFF3C4] text-[#9A6A00]"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <Star size={13} />
                          {gateway.isDefault ? "Default" : "Set Default"}
                        </button>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(gateway)}
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold transition ${
                            gateway.isActive
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                              : "bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100"
                          }`}
                        >
                          {gateway.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleTestSavedGateway(gateway._id)}
                            disabled={testing}
                            className="rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                          >
                            {testing ? "Testing..." : "Test"}
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditModal(gateway)}
                            className="rounded-xl border border-violet-100 bg-violet-50 p-2 text-violet-700 hover:bg-violet-100"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteGateway(gateway)}
                            className="rounded-xl border border-red-100 bg-red-50 p-2 text-red-600 hover:bg-red-100"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {isModalOpen && (
        <Modal
          title={editingId ? "Edit Email Gateway" : "Add Email Gateway"}
          onClose={() => {
            setIsModalOpen(false);
            setEditingId(null);
            setError("");
          }}
          onSave={saveGateway}
          onTest={handleTestUnsavedGateway}
          saving={saving}
          testing={testing}
          showTestButton
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Gateway Name" required>
              <Input
                value={form.gatewayName}
                onChange={(e) => updateField("gatewayName", e.target.value)}
              />
            </Field>

            <Field label="Gateway Type" required>
              <Select
                value={form.gatewayType}
                onChange={(e) => updateField("gatewayType", e.target.value)}
              >
                <option value="">Select Gateway Type</option>
                <option value="SMTP">SMTP</option>
              </Select>
            </Field>

            <Field label="Host" required>
              <Input
                value={form.host}
                onChange={(e) => updateField("host", e.target.value)}
              />
            </Field>

            <Field label="Driver">
              <Input
                value={form.driver}
                onChange={(e) => updateField("driver", e.target.value)}
              />
            </Field>

            <Field label="Port" required>
              <Input
                type="number"
                value={form.port}
                onChange={(e) => updateField("port", e.target.value)}
              />
            </Field>

            <Field label="Encryption" required>
              <Select
                value={form.encryption}
                onChange={(e) => updateField("encryption", e.target.value)}
              >
                <option value="">Select Encryption</option>
                <option value="TLS">TLS</option>
                <option value="STARTTLS">STARTTLS</option>
                <option value="SSL">SSL</option>
                <option value="NONE">None</option>
              </Select>
            </Field>

            <Field label="Username" required>
              <Input
                name="smtp_gateway_username"
                value={form.username}
                onChange={(e) => updateField("username", e.target.value)}
                autoComplete="new-password"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
              />
            </Field>

            <Field label="Password / App Password" required>
              <Input
                name="smtp_gateway_app_password"
                type="password"
                value={form.password}
                onChange={(e) => updateField("password", e.target.value)}
                autoComplete="new-password"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
              />
            </Field>

            <Field label="From Email">
              <Input
                name="smtp_gateway_from_email"
                value={form.fromEmail}
                onChange={(e) => updateField("fromEmail", e.target.value)}
                autoComplete="new-password"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
              />
            </Field>

            <Field label="From Name">
              <Input
                value={form.fromName}
                onChange={(e) => updateField("fromName", e.target.value)}
              />
            </Field>
            <Field label="Status" required>
              <Select
                value={form.isActive ? "true" : "false"}
                onChange={(e) =>
                  updateField("isActive", e.target.value === "true")
                }
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </Select>
            </Field>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default EmailGateways;
