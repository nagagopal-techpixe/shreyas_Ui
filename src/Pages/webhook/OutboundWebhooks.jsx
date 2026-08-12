import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Copy,
  Check,
  Webhook,
  AlertCircle,
  CheckCircle2,
  Clock,
  X,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  getWebhooks,
  createWebhook,
  updateWebhook,
  deleteWebhook,
} from "./Webhookapi.js";

const EVENT_OPTIONS = [
  { value: "lead.created", label: "Lead Created" },
  { value: "lead.updated", label: "Lead Updated" },
  { value: "lead.converted", label: "Lead Converted" },
];

const formatDate = (date) => {
  if (!date) return "Never";
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex items-center gap-1.5 rounded-lg border border-[#E8E0D2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0C1B3A] transition hover:border-[#C89B3C] hover:text-[#C89B3C]"
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
};

const SecretBanner = ({ secret, onDismiss }) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-600" />
          <p className="text-sm font-bold text-amber-800">
            Save this secret — it won't be shown again
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-amber-400 transition hover:text-amber-700"
        >
          <X size={16} />
        </button>
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-white px-3 py-2">
        <code className="flex-1 break-all font-mono text-xs text-slate-700">
          {visible ? secret : "•".repeat(secret.length)}
        </code>
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="shrink-0 text-slate-400 transition hover:text-[#0C1B3A]"
        >
          {visible ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
        <CopyButton text={secret} />
      </div>
    </div>
  );
};

const AddWebhookModal = ({ onClose, onCreated }) => {
  const [form, setForm] = useState({
    name: "",
    url: "",
    secret: "",
    events: ["lead.created"],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleEvent = (value) => {
    setForm((prev) => ({
      ...prev,
      events: prev.events.includes(value)
        ? prev.events.filter((e) => e !== value)
        : [...prev.events, value],
    }));
  };

  const handleSubmit = async () => {
    if (!form.url.trim()) {
      setError("Destination URL is required.");
      return;
    }
    if (form.events.length === 0) {
      setError("Select at least one event.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await createWebhook({
        url: form.url.trim(),
        name: form.name.trim() || undefined,
        secret: form.secret.trim() || undefined,
        events: form.events,
      });

      if (!data.success) {
        setError(data.message || "Failed to register webhook.");
        return;
      }

      onCreated(data.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E8E0D2] px-6 py-5">
          <h2 className="text-lg font-bold text-[#0C1B3A]">
            Register Webhook
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-[#F6F1E8] hover:text-[#0C1B3A]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 px-6 py-6">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-slate-500">
              Name <span className="font-normal normal-case text-slate-400">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. CRM Sync, Twilio"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-xl border border-[#E8E0D2] bg-[#F6F1E8] px-4 py-3 text-sm text-[#0C1B3A] outline-none placeholder:text-slate-400 focus:border-[#C89B3C] focus:ring-2 focus:ring-[#C89B3C]/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-slate-500">
              Destination URL <span className="text-red-500">*</span>
            </label>
            <input
              type="url"
              placeholder="https://your-server.com/webhook"
              value={form.url}
              onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
              className="w-full rounded-xl border border-[#E8E0D2] bg-[#F6F1E8] px-4 py-3 text-sm text-[#0C1B3A] outline-none placeholder:text-slate-400 focus:border-[#C89B3C] focus:ring-2 focus:ring-[#C89B3C]/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-slate-500">
              Secret <span className="font-normal normal-case text-slate-400">(auto-generated if blank)</span>
            </label>
            <input
              type="text"
              placeholder="Leave blank to auto-generate"
              value={form.secret}
              onChange={(e) => setForm((p) => ({ ...p, secret: e.target.value }))}
              className="w-full rounded-xl border border-[#E8E0D2] bg-[#F6F1E8] px-4 py-3 font-mono text-sm text-[#0C1B3A] outline-none placeholder:text-slate-400 placeholder:font-sans focus:border-[#C89B3C] focus:ring-2 focus:ring-[#C89B3C]/20"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-slate-500">
              Events <span className="text-red-500">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {EVENT_OPTIONS.map((ev) => {
                const active = form.events.includes(ev.value);
                return (
                  <button
                    key={ev.value}
                    type="button"
                    onClick={() => toggleEvent(ev.value)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      active
                        ? "border-[#C89B3C] bg-[#C89B3C] text-white"
                        : "border-[#E8E0D2] bg-[#F6F1E8] text-slate-600 hover:border-[#C89B3C] hover:text-[#C89B3C]"
                    }`}
                  >
                    {ev.label}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              <AlertCircle size={14} />
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-[#E8E0D2] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E8E0D2] px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-[#F6F1E8]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-[#0C1B3A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#162847] disabled:opacity-60"
          >
            {loading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <Plus size={15} />
            )}
            Register
          </button>
        </div>
      </div>
    </div>
  );
};

const WebhookCard = ({ webhook, onToggle, onDelete }) => {
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState(false);

  const handleToggle = async () => {
    setToggling(true);
    await onToggle(webhook._id, !webhook.active);
    setToggling(false);
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete webhook "${webhook.name || webhook.url}"?`))
      return;
    setDeleting(true);
    await onDelete(webhook._id);
    setDeleting(false);
  };

  return (
    <div className="rounded-2xl border border-[#E8E0D2] bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate text-[15px] font-bold text-[#0C1B3A]">
              {webhook.name || "Unnamed Webhook"}
            </p>
            <span
              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                webhook.active
                  ? "bg-green-100 text-green-700"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {webhook.active ? "Active" : "Inactive"}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <p className="truncate font-mono text-xs text-slate-500">
              {webhook.url}
            </p>
            <CopyButton text={webhook.url} />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleToggle}
            disabled={toggling}
            title={webhook.active ? "Disable" : "Enable"}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-[#F6F1E8] hover:text-[#0C1B3A] disabled:opacity-50"
          >
            {webhook.active ? (
              <ToggleRight size={20} className="text-green-600" />
            ) : (
              <ToggleLeft size={20} />
            )}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            title="Delete"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
          >
            {deleting ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-300 border-t-red-500" />
            ) : (
              <Trash2 size={16} />
            )}
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {webhook.events.map((ev) => (
          <span
            key={ev}
            className="rounded-lg border border-[#E8E0D2] bg-[#F6F1E8] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#0C1B3A]"
          >
            {ev}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-[#F0EBE2] pt-3 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <CheckCircle2 size={13} className="text-green-500" />
          Last delivery: {formatDate(webhook.lastDeliveredAt)}
        </span>
        {webhook.failureCount > 0 && (
          <span className="flex items-center gap-1.5 text-red-500">
            <AlertCircle size={13} />
            {webhook.failureCount} failure{webhook.failureCount > 1 ? "s" : ""}
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <Clock size={13} />
          Added {formatDate(webhook.createdAt)}
        </span>
      </div>
    </div>
  );
};

const OutboundWebhooks = () => {
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newSecret, setNewSecret] = useState(null);

  const fetchWebhooks = async () => {
    try {
      const data = await getWebhooks();
      if (data.success) setWebhooks(data.data);
    } catch {
      setWebhooks((prev) => prev);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWebhooks();
  }, []);

  const handleCreated = (created) => {
    setWebhooks((prev) => [created, ...prev]);
    setNewSecret(created.secret);
    setShowModal(false);
  };

  const handleToggle = async (id, active) => {
    try {
      const data = await updateWebhook(id, { active });
      if (data.success) {
        setWebhooks((prev) =>
          prev.map((wh) => (wh._id === id ? { ...wh, active } : wh))
        );
      }
    } catch {
      setWebhooks((prev) => prev);
    }
  };

  const handleDelete = async (id) => {
    try {
      const data = await deleteWebhook(id);
      if (data.success) {
        setWebhooks((prev) => prev.filter((wh) => wh._id !== id));
      }
    } catch {
      setWebhooks((prev) => prev);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      {showModal && (
        <AddWebhookModal
          onClose={() => setShowModal(false)}
          onCreated={handleCreated}
        />
      )}

      {newSecret && (
        <SecretBanner
          secret={newSecret}
          onDismiss={() => setNewSecret(null)}
        />
      )}

      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C89B3C]">
            Outbound Webhooks
          </p>
          <p className="mt-0.5 text-sm text-slate-500">
            Send lead events to external services in real time.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-2xl bg-[#0C1B3A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#162847]"
        >
          <Plus size={16} />
          Add Webhook
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-[320px] items-center justify-center">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-[#0C1B3A]" />
        </div>
      ) : webhooks.length === 0 ? (
        <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed border-[#E8E0D2] bg-white">
          <Webhook size={36} className="mb-3 text-slate-300" />
          <p className="text-sm font-bold text-[#0C1B3A]">No webhooks yet</p>
          <p className="mt-1 text-xs text-slate-400">
            Add a webhook to start receiving lead events.
          </p>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="mt-5 flex items-center gap-2 rounded-xl bg-[#0C1B3A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#162847]"
          >
            <Plus size={15} />
            Add Webhook
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {webhooks.map((wh) => (
            <WebhookCard
              key={wh._id}
              webhook={wh}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default OutboundWebhooks;