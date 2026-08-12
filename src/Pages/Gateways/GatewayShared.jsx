import { AlertTriangle, CheckCircle2, Info, Trash2, X } from "lucide-react";
export const inputClass =
  "w-full rounded-2xl border border-[#E7E2D8] bg-[#FBF8F2] px-4 py-3 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#C89B3C] focus:bg-white focus:ring-4 focus:ring-[#C89B3C]/10";

export const Field = ({ label, required, children, className = "" }) => (
  <div className={className}>
    <label className="mb-2 block text-sm font-semibold text-slate-800">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
  </div>
);

export const Input = (props) => (
  <input
    autoComplete="off"
    {...props}
    className={`${inputClass} ${props.className || ""}`}
  />
);

export const Select = (props) => (
  <select {...props} className={`${inputClass} ${props.className || ""}`}>
    {props.children}
  </select>
);

export const Modal = ({
  title,
  onClose,
  children,
  onSave,
  onTest,
  saving,
  testing,
  showTestButton,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
    <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-8 py-5">
        <h2 className="text-2xl font-black text-[#0C1B3A]">{title}</h2>

        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
        >
          <X size={22} />
        </button>
      </div>

      <div className="px-8 py-7">
        <input
          type="text"
          name="fake_username"
          autoComplete="username"
          className="hidden"
          tabIndex={-1}
        />

        <input
          type="password"
          name="fake_password"
          autoComplete="current-password"
          className="hidden"
          tabIndex={-1}
        />

        {children}
      </div>
      <div className="sticky bottom-0 flex justify-end gap-3 border-t bg-white px-8 py-5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-red-200 px-6 py-3 font-bold text-red-600 hover:bg-red-50"
        >
          Close
        </button>

        {showTestButton && (
          <button
            type="button"
            onClick={onTest}
            disabled={testing}
            className="rounded-xl bg-emerald-600 px-7 py-3 font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {testing ? "Testing..." : "Test Gateway"}
          </button>
        )}

        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="rounded-xl bg-[#0C1B3A] px-7 py-3 font-bold text-white hover:bg-[#10264F] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  </div>
);

export const PageHeader = ({ title, description }) => (
  <section className="rounded-[2rem] bg-[#0C1B3A] p-7 text-white shadow-xl">
    <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-[#C89B3C]">
      Shreyas One City
    </p>

    <h1 className="mt-3 text-3xl font-black tracking-tight">{title}</h1>

    <p className="mt-3 max-w-3xl text-sm font-medium leading-6 text-white/70">
      {description}
    </p>
  </section>
);

export const Toast = ({ toast, onClose }) => {
  if (!toast) return null;

  const config = {
    success: {
      icon: CheckCircle2,
      wrapper: "border-emerald-200 bg-emerald-50 text-emerald-800",
      iconClass: "text-emerald-600",
    },
    error: {
      icon: AlertTriangle,
      wrapper: "border-red-200 bg-red-50 text-red-800",
      iconClass: "text-red-600",
    },
    warning: {
      icon: AlertTriangle,
      wrapper: "border-amber-200 bg-amber-50 text-amber-800",
      iconClass: "text-amber-600",
    },
    info: {
      icon: Info,
      wrapper: "border-blue-200 bg-blue-50 text-blue-800",
      iconClass: "text-blue-600",
    },
  };

  const selected = config[toast.type] || config.info;
  const Icon = selected.icon;

  return (
    <div className="fixed right-6 top-6 z-[9999] w-[360px] max-w-[calc(100vw-2rem)]">
      <div
        className={`flex items-start gap-3 rounded-2xl border px-4 py-4 shadow-2xl backdrop-blur ${selected.wrapper}`}
      >
        <span className="mt-0.5">
          <Icon size={22} className={selected.iconClass} />
        </span>

        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-black">{toast.title}</h4>
          {toast.message && (
            <p className="mt-1 text-sm font-semibold opacity-80">
              {toast.message}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-1 opacity-70 hover:bg-white/60 hover:opacity-100"
        >
          <X size={17} />
        </button>
      </div>
    </div>
  );
};

export const ConfirmDialog = ({
  open,
  title,
  message,
  confirmText = "Delete",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  loading,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/50 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-red-50 text-red-600">
            <Trash2 size={22} />
          </span>

          <div className="min-w-0">
            <h3 className="text-xl font-black text-[#0C1B3A]">{title}</h3>
            <p className="mt-2 text-sm font-semibold leading-6 text-slate-500">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Deleting..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
