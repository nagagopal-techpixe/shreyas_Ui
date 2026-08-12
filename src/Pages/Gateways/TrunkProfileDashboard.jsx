import { createElement, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BadgeIndianRupee,
  Building2,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  CreditCard,
  FileText,
  Landmark,
  LockKeyhole,
  PhoneCall,
  PhoneIncoming,
  PhoneOutgoing,
  ReceiptText,
  Search,
  Server,
  ShieldCheck,
  Smartphone,
  University,
  WalletCards,
  X,
} from "lucide-react";

import { useLocation, useNavigate, useParams } from "react-router-dom";

const CUSTOMER_NUMBER_STORAGE_KEY = "customer-phone-number-directory";

const CUSTOMER_TRUNK_STORAGE_KEY = "customer-sip-trunks";

const CUSTOMER_WALLET_STORAGE_KEY = "customer-wallet";

const CUSTOMER_TRANSACTION_STORAGE_KEY = "customer-wallet-transactions";
const CUSTOMER_KYC_STORAGE_KEY = "customer-kyc";

const formControlClass =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#C89B3C] focus:ring-4 focus:ring-[#C89B3C]/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0C1B3A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#142D5C] disabled:cursor-not-allowed disabled:opacity-60";

const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60";

const UPI_APPS = [
  {
    id: "google_pay",
    label: "Google Pay",
    shortLabel: "GPay",
  },
  {
    id: "phonepe",
    label: "PhonePe",
    shortLabel: "PhonePe",
  },
  {
    id: "paytm",
    label: "Paytm",
    shortLabel: "Paytm",
  },
  {
    id: "bhim",
    label: "BHIM UPI",
    shortLabel: "BHIM",
  },
  {
    id: "other_upi",
    label: "Other UPI",
    shortLabel: "UPI",
  },
];

const POPULAR_BANKS = [
  {
    id: "sbi",
    label: "State Bank of India",
    shortLabel: "SBI",
  },
  {
    id: "hdfc",
    label: "HDFC Bank",
    shortLabel: "HDFC",
  },
  {
    id: "icici",
    label: "ICICI Bank",
    shortLabel: "ICICI",
  },
  {
    id: "axis",
    label: "Axis Bank",
    shortLabel: "AXIS",
  },
  {
    id: "kotak",
    label: "Kotak Mahindra Bank",
    shortLabel: "KOTAK",
  },
];

const OTHER_BANKS = [
  {
    id: "canara",
    label: "Canara Bank",
  },
  {
    id: "union",
    label: "Union Bank of India",
  },
  {
    id: "bank_of_baroda",
    label: "Bank of Baroda",
  },
  {
    id: "indian_bank",
    label: "Indian Bank",
  },
  {
    id: "idbi",
    label: "IDBI Bank",
  },
  {
    id: "yes_bank",
    label: "YES Bank",
  },
];

const ALL_BANKS = [...POPULAR_BANKS, ...OTHER_BANKS];

const emptyCardForm = {
  holderName: "",
  cardNumber: "",
  expiry: "",
  cvv: "",
};

const emptyTrunkSetupForm = {
  name: "",
  direction: "both",

  authMode: "credentials",

  username: "",
  password: "",

  ipAddress: "",
  originationUri: "",

  transport: "udp",
  secure: false,
};

const createId = (prefix = "item") => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const profileModuleGroups = [
  {
    id: "setup",
    label: "Setup",
    modules: [
      {
        id: "call-settings",
        label: "Call Settings",
        icon: PhoneCall,
      },
      {
        id: "sip-setup",
        label: "SIP Setup",
        icon: Server,
      },
    ],
  },
  {
    id: "billing",
    label: "Billing",
    modules: [
      {
        id: "number-billing",
        label: "Number Billing",
        icon: WalletCards,
      },
      {
        id: "payment-history",
        label: "Payment History",
        icon: CreditCard,
      },
      {
        id: "transaction-activity",
        label: "Wallet Transactions",
        icon: ReceiptText,
      },
    ],
  },
  {
    id: "usage",
    label: "Usage",
    modules: [
      {
        id: "call-traffic",
        label: "Call Traffic",
        icon: PhoneIncoming,
      },
      {
        id: "daily-traffic",
        label: "Daily Usage",
        icon: Clock3,
      },
      {
        id: "call-logs",
        label: "Call Logs",
        icon: PhoneCall,
      },
    ],
  },
  {
    id: "account",
    label: "Account",
    modules: [
      {
        id: "business-kyc",
        label: "Business & KYC",
        icon: Building2,
      },
    ],
  },
];

const mockDashboardData = {
  calls: {
    total_calls: 210,
    answered_calls: 178,
    total_minutes: 157.2,
    total_cost: 108.24,
  },

  traffic: {
    inbound: {
      total_calls: 28,
      answered_calls: 20,
      total_minutes: 25.5,
      total_cost: 17.26,
    },

    outbound: {
      total_calls: 182,
      answered_calls: 158,
      total_minutes: 131.7,
      total_cost: 90.98,
    },
  },

  time_series: [
    {
      date: "2026-07-10",
      total_calls: 32,
      answered_calls: 25,
      total_minutes: 23.5,
      total_cost: 18.6,
      inbound_calls: 6,
      outbound_calls: 26,
    },
    {
      date: "2026-07-11",
      total_calls: 41,
      answered_calls: 35,
      total_minutes: 31.4,
      total_cost: 22.25,
      inbound_calls: 8,
      outbound_calls: 33,
    },
    {
      date: "2026-07-12",
      total_calls: 27,
      answered_calls: 24,
      total_minutes: 19.8,
      total_cost: 13.9,
      inbound_calls: 4,
      outbound_calls: 23,
    },
    {
      date: "2026-07-13",
      total_calls: 38,
      answered_calls: 31,
      total_minutes: 29.1,
      total_cost: 20.3,
      inbound_calls: 5,
      outbound_calls: 33,
    },
    {
      date: "2026-07-14",
      total_calls: 29,
      answered_calls: 25,
      total_minutes: 22.3,
      total_cost: 15.7,
      inbound_calls: 3,
      outbound_calls: 26,
    },
    {
      date: "2026-07-15",
      total_calls: 43,
      answered_calls: 38,
      total_minutes: 31.1,
      total_cost: 17.49,
      inbound_calls: 2,
      outbound_calls: 41,
    },
  ],
};

const createMockCallLogs = (assignedNumber) => [
  {
    id: "CALL-1008",
    contactName: "Ramesh Kumar",
    direction: "outgoing",
    from: assignedNumber,
    to: "+91 98765 43210",
    startedAt: "2026-07-16T10:42:00+05:30",
    durationSeconds: 192,
    ratePerMinute: 1.2,
    amount: 3.84,
    status: "completed",
  },
  {
    id: "CALL-1007",
    contactName: "Priya Sharma",
    direction: "incoming",
    from: "+91 98480 12345",
    to: assignedNumber,
    startedAt: "2026-07-16T09:15:00+05:30",
    durationSeconds: 426,
    ratePerMinute: 1,
    amount: 7.1,
    status: "completed",
  },
  {
    id: "CALL-1006",
    contactName: "Suresh Reddy",
    direction: "outgoing",
    from: assignedNumber,
    to: "+91 99887 77665",
    startedAt: "2026-07-15T17:30:00+05:30",
    durationSeconds: 78,
    ratePerMinute: 1.2,
    amount: 1.56,
    status: "completed",
  },
  {
    id: "CALL-1005",
    contactName: "Unknown Caller",
    direction: "incoming",
    from: "+91 97000 11223",
    to: assignedNumber,
    startedAt: "2026-07-15T16:05:00+05:30",
    durationSeconds: 0,
    ratePerMinute: 0,
    amount: 0,
    status: "missed",
  },
  {
    id: "CALL-1004",
    contactName: "Kiran",
    direction: "outgoing",
    from: assignedNumber,
    to: "+91 91234 56780",
    startedAt: "2026-07-15T14:22:00+05:30",
    durationSeconds: 315,
    ratePerMinute: 1.2,
    amount: 6.3,
    status: "completed",
  },
  {
    id: "CALL-1003",
    contactName: "Anil Kumar",
    direction: "outgoing",
    from: assignedNumber,
    to: "+91 90000 44556",
    startedAt: "2026-07-14T12:10:00+05:30",
    durationSeconds: 0,
    ratePerMinute: 0,
    amount: 0,
    status: "busy",
  },
];

const formatCurrency = (value = 0) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
};

const formatDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
  }).format(date);
};

const formatDuration = (value = 0) => {
  const totalSeconds = Math.max(0, Math.round(Number(value || 0)));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }

  return `${seconds}s`;
};

const formatMinutes = (value = 0) => {
  const totalMinutes = Number(value || 0);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = Math.round(totalMinutes % 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${totalMinutes.toFixed(1)} min`;
};

const readLocalStorage = (key, fallback) => {
  try {
    const storedValue = localStorage.getItem(key);

    if (!storedValue) {
      return fallback;
    }

    return JSON.parse(storedValue);
  } catch (error) {
    console.error(`Unable to read ${key}:`, error);
    return fallback;
  }
};

const writeLocalStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Unable to write ${key}:`, error);
  }
};

const callStatusClass = (status) => {
  const normalizedStatus = String(status || "").toLowerCase();

  if (["completed", "answered"].includes(normalizedStatus)) {
    return "bg-emerald-100 text-emerald-700";
  }

  if (normalizedStatus === "missed") {
    return "bg-red-100 text-red-700";
  }

  if (normalizedStatus === "busy") {
    return "bg-sky-100 text-sky-700";
  }

  if (normalizedStatus === "failed") {
    return "bg-amber-100 text-amber-700";
  }

  return "bg-slate-100 text-slate-600";
};

const paymentStatusClass = (status) => {
  const normalizedStatus = String(status || "").toLowerCase();

  if (normalizedStatus === "paid") {
    return "bg-emerald-100 text-emerald-700";
  }

  if (normalizedStatus === "pending") {
    return "bg-amber-100 text-amber-700";
  }

  if (normalizedStatus === "failed") {
    return "bg-red-100 text-red-700";
  }

  return "bg-slate-100 text-slate-600";
};

const getPaymentTypeLabel = (type) => {
  const labels = {
    number_purchase: "Number Purchase",
    monthly_renewal: "Monthly Renewal",
    wallet_topup: "Wallet Top-up",
    call_usage: "Call Usage",
    refund: "Refund",
  };

  return labels[type] || "Payment";
};

const getPaymentMethodLabel = (transaction) => {
  if (transaction?.paymentMethodLabel) {
    return transaction.paymentMethodLabel;
  }

  const methodLabels = {
    upi: "UPI",
    card: "Card",
    net_banking: "Net Banking",
    wallet: "Wallet",
  };

  return methodLabels[transaction?.method] || transaction?.method || "Payment";
};

const StatCard = ({ icon, label, value, helper, iconClassName }) => {
  return (
    <article className="rounded-[2rem] border border-[#E7E2D8] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-500">{label}</p>

          <p className="mt-3 break-words text-2xl font-bold text-[#0C1B3A]">
            {value}
          </p>

          <p className="mt-2 text-sm leading-6 text-slate-500">{helper}</p>
        </div>

        <span
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${iconClassName}`}
        >
          {createElement(icon, {
            size: 22,
          })}
        </span>
      </div>
    </article>
  );
};

const DetailRow = ({ label, value }) => {
  return (
    <div className="flex items-start justify-between gap-5 border-b border-slate-100 py-3 last:border-b-0">
      <span className="text-sm font-medium text-slate-500">{label}</span>

      <span className="max-w-[62%] break-words text-right text-sm font-semibold text-[#0C1B3A]">
        {value !== undefined && value !== null && value !== "" ? value : "—"}
      </span>
    </div>
  );
};

const TrafficCard = ({ title, description, icon, traffic }) => {
  const totalCalls = Number(traffic?.total_calls || 0);

  const answeredCalls = Number(traffic?.answered_calls || 0);

  const answerRate = totalCalls > 0 ? (answeredCalls / totalCalls) * 100 : 0;

  return (
    <article className="rounded-[2rem] border border-[#E7E2D8] bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#0C1B3A]/10 text-[#0C1B3A]">
            {createElement(icon, {
              size: 21,
            })}
          </span>

          <div>
            <h3 className="text-lg font-bold text-[#0C1B3A]">{title}</h3>

            <p className="mt-1 text-sm text-slate-500">{description}</p>
          </div>
        </div>

        <span className="w-fit rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700">
          {answerRate.toFixed(1)}% answered
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Total Calls", totalCalls],
          ["Answered", answeredCalls],
          ["Talk Time", formatMinutes(traffic?.total_minutes)],
          ["Cost", formatCurrency(traffic?.total_cost)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-[#F8F5EF] p-4">
            <p className="text-xs font-medium text-slate-500">{label}</p>

            <p className="mt-2 text-lg font-bold text-[#0C1B3A]">{value}</p>
          </div>
        ))}
      </div>
    </article>
  );
};

const Modal = ({ title, subtitle, onClose, children }) => {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-[2rem] bg-white shadow-2xl">
        <div className="flex shrink-0 items-start justify-between gap-4 bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#142D5C] px-6 py-5 text-white">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E8C76A]">
              Customer Wallet
            </p>

            <h2 className="mt-1 text-2xl font-bold">{title}</h2>

            <p className="mt-1 text-sm text-slate-300">{subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white/10 transition hover:bg-white/20"
            aria-label="Close wallet modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6">{children}</div>
      </div>
    </div>
  );
};

const ConfirmationModal = ({
  title,
  description,
  confirmLabel,
  onConfirm,
  onClose,
  processing = false,
}) => {
  return (
    <div
      className="fixed inset-0 z-[160] flex items-center justify-center bg-slate-950/60 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !processing) {
          onClose();
        }
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-lg overflow-hidden rounded-[2rem] border border-white/20 bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#142D5C] px-6 py-5 text-white">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E8C76A]">
              SIP Assignment
            </p>

            <h2 className="mt-1 text-2xl font-bold">{title}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white/10 transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close confirmation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-500 text-white">
              <Server size={20} />
            </span>

            <div>
              <h3 className="font-bold text-[#0C1B3A]">
                Calling will be temporarily unavailable
              </h3>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                {description}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={processing}
              className={secondaryButtonClass}
            >
              Keep Current Trunk
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={processing}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {processing ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />
                  Updating
                </>
              ) : (
                <>
                  <Server size={17} />
                  {confirmLabel}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const TrunkProfileDashboard = () => {
  const { trunkId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const numbers = useMemo(() => {
    return readLocalStorage(CUSTOMER_NUMBER_STORAGE_KEY, []);
  }, []);

  const sourceNumber = useMemo(() => {
    const savedProfile = readLocalStorage(
      `customer-number-profile-${trunkId}`,
      null,
    );

    const directoryNumber = numbers.find((item) => item.id === trunkId) || null;

    const routeNumber = location.state?.number || location.state?.trunk;

    const candidates = [
      savedProfile,
      directoryNumber,
      routeNumber?.id === trunkId ? routeNumber : null,
    ].filter(Boolean);

    if (candidates.length === 0) {
      return null;
    }

    return candidates.sort((first, second) => {
      const firstTime = new Date(
        first.updatedAt || first.createdAt || 0,
      ).getTime();

      const secondTime = new Date(
        second.updatedAt || second.createdAt || 0,
      ).getTime();

      return secondTime - firstTime;
    })[0];
  }, [location.state, numbers, trunkId]);

  const [numberProfile, setNumberProfile] = useState(() => sourceNumber);

  const [activeModule, setActiveModule] = useState(() => {
    if (
      location.state?.setupRequired ||
      sourceNumber?.assignmentStatus !== "assigned"
    ) {
      return "sip-setup";
    }

    return "call-settings";
  });

  const [search, setSearch] = useState("");

  const [toast, setToast] = useState(() => {
    if (!location.state?.purchaseSuccess || !sourceNumber) {
      return null;
    }

    return {
      type: "success",
      title: "Phone number purchased",
      message: `${sourceNumber.phoneNumber} is in your account. Create or select a SIP trunk and assign the number before enabling call routing.`,
    };
  });

  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [walletAmount, setWalletAmount] = useState("");
  const [walletPaymentMethod, setWalletPaymentMethod] = useState("upi");

  const [selectedUpiApp, setSelectedUpiApp] = useState("");
  const [upiId, setUpiId] = useState("");

  const [cardForm, setCardForm] = useState(emptyCardForm);

  const [selectedBank, setSelectedBank] = useState("");
  const [walletPaymentError, setWalletPaymentError] = useState("");

  const [isProcessing, setIsProcessing] = useState(false);

  const [accountWallet, setAccountWallet] = useState(() =>
    readLocalStorage(CUSTOMER_WALLET_STORAGE_KEY, {
      balance: 0,
      monthlySpend: 0,
      lowBalanceThreshold: 1000,
      currency: "INR",
    }),
  );

  const [accountTransactions, setAccountTransactions] = useState(() =>
    readLocalStorage(CUSTOMER_TRANSACTION_STORAGE_KEY, []),
  );

  const [trunks, setTrunks] = useState(() =>
    readLocalStorage(CUSTOMER_TRUNK_STORAGE_KEY, []),
  );

  const [selectedExistingTrunkId, setSelectedExistingTrunkId] = useState("");

  const [trunkSetupForm, setTrunkSetupForm] = useState(emptyTrunkSetupForm);

  const [trunkSetupErrors, setTrunkSetupErrors] = useState({});

  const [isSettingUpTrunk, setIsSettingUpTrunk] = useState(false);
  const [isEditingDirection, setIsEditingDirection] = useState(false);
  const [draftDirection, setDraftDirection] = useState("both");
  const [isSavingDirection, setIsSavingDirection] = useState(false);

  const [changeTrunkModalOpen, setChangeTrunkModalOpen] = useState(false);

  const [directionChangeModalOpen, setDirectionChangeModalOpen] =
    useState(false);

  const [isUpdatingTrunkService, setIsUpdatingTrunkService] = useState(false);
  const accountKyc = useMemo(() => {
    return readLocalStorage(CUSTOMER_KYC_STORAGE_KEY, sourceNumber?.kyc || {});
  }, [sourceNumber]);

  const assignedTrunk = numberProfile?.trunkId
    ? trunks.find((trunk) => trunk.trunkId === numberProfile.trunkId) || null
    : null;

  const isTrunkAssigned =
    numberProfile?.assignmentStatus === "assigned" && Boolean(assignedTrunk);

  useEffect(() => {
    setDraftDirection(assignedTrunk?.direction || "both");
    setIsEditingDirection(false);
  }, [assignedTrunk?.trunkId, assignedTrunk?.direction]);

  useEffect(() => {
    setNumberProfile(sourceNumber);
    setSelectedExistingTrunkId("");
    setSearch("");

    if (
      location.state?.setupRequired ||
      sourceNumber?.assignmentStatus !== "assigned"
    ) {
      setActiveModule("sip-setup");
      return;
    }

    setActiveModule("call-settings");
  }, [location.state?.setupRequired, sourceNumber, trunkId]);

  useEffect(() => {
    if (!toast) return undefined;

    const timeout = window.setTimeout(() => {
      setToast(null);
    }, 3500);

    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (!walletModalOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [walletModalOpen]);

  useEffect(() => {
    if (!location.state?.purchaseSuccess || !numberProfile) {
      return;
    }

    navigate(location.pathname, {
      replace: true,
      state: {
        number: numberProfile,
      },
    });
  }, [
    location.pathname,
    location.state?.purchaseSuccess,
    navigate,
    numberProfile,
  ]);

  const showToast = (type, title, message) => {
    setToast({
      type,
      title,
      message,
    });
  };

  const persistNumberProfile = (updatedNumber) => {
    const currentDirectory = readLocalStorage(CUSTOMER_NUMBER_STORAGE_KEY, []);

    const numberExists = currentDirectory.some(
      (item) => item.id === updatedNumber.id,
    );

    const updatedDirectory = numberExists
      ? currentDirectory.map((item) =>
          item.id === updatedNumber.id ? updatedNumber : item,
        )
      : [updatedNumber, ...currentDirectory];

    writeLocalStorage(CUSTOMER_NUMBER_STORAGE_KEY, updatedDirectory);

    writeLocalStorage(
      `customer-number-profile-${updatedNumber.id}`,
      updatedNumber,
    );

    setNumberProfile(updatedNumber);
  };

  const persistTrunkDirectory = (updatedTrunks) => {
  setTrunks(updatedTrunks);

  writeLocalStorage(
    CUSTOMER_TRUNK_STORAGE_KEY,
    updatedTrunks,
  );

  window.dispatchEvent(
    new CustomEvent("customer-sip-trunks-updated", {
      detail: updatedTrunks,
    }),
  );
};

  const updateTrunkSetupField = (field, value) => {
    setTrunkSetupForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setTrunkSetupErrors((previous) => ({
      ...previous,
      [field]: "",
    }));
  };

  const linkNumberToTrunk = (trunk) => {
    if (!numberProfile) return;

    const linkedAt = new Date().toISOString();

    const cleanedTrunks = trunks.map((item) => {
      if (item.trunkId === trunk.trunkId) {
        return item;
      }

      return {
        ...item,

        assignedNumberIds: (item.assignedNumberIds || []).filter(
          (numberId) => numberId !== numberProfile.id,
        ),

        assignedNumbers: (item.assignedNumbers || []).filter(
          (phoneNumber) => phoneNumber !== numberProfile.phoneNumber,
        ),
      };
    });

    const existingTarget = cleanedTrunks.find(
      (item) => item.trunkId === trunk.trunkId,
    );

    const updatedTrunk = {
      ...(existingTarget || {}),
      ...trunk,

      assignedNumberIds: Array.from(
        new Set([
          ...(existingTarget?.assignedNumberIds ||
            trunk.assignedNumberIds ||
            []),
          numberProfile.id,
        ]),
      ),

      assignedNumbers: Array.from(
        new Set([
          ...(existingTarget?.assignedNumbers || trunk.assignedNumbers || []),
          numberProfile.phoneNumber,
        ]),
      ),

      updatedAt: linkedAt,
    };

    const updatedTrunks = existingTarget
      ? cleanedTrunks.map((item) =>
          item.trunkId === updatedTrunk.trunkId ? updatedTrunk : item,
        )
      : [updatedTrunk, ...cleanedTrunks];

    persistTrunkDirectory(updatedTrunks);

    const updatedNumber = {
      ...numberProfile,

      assignmentStatus: "assigned",
      linkedResourceType: "trunk",

      trunkId: updatedTrunk.trunkId,
      linkedAt,

      updatedAt: linkedAt,
    };

    persistNumberProfile(updatedNumber);

    setSelectedExistingTrunkId("");
    setActiveModule("call-settings");
  };

  const unassignCurrentTrunk = () => {
    if (!numberProfile || !assignedTrunk) {
      return;
    }

    const unassignedAt = new Date().toISOString();

    const updatedTrunks = trunks.map((trunk) => {
      if (trunk.trunkId !== assignedTrunk.trunkId) {
        return trunk;
      }

      return {
        ...trunk,

        assignedNumberIds: (trunk.assignedNumberIds || []).filter(
          (numberId) => numberId !== numberProfile.id,
        ),

        assignedNumbers: (trunk.assignedNumbers || []).filter(
          (phoneNumber) => phoneNumber !== numberProfile.phoneNumber,
        ),

        updatedAt: unassignedAt,
      };
    });

    persistTrunkDirectory(updatedTrunks);

    persistNumberProfile({
      ...numberProfile,

      assignmentStatus: "unassigned",
      linkedResourceType: null,

      trunkId: null,
      linkedAt: null,

      updatedAt: unassignedAt,
    });

    setSelectedExistingTrunkId("");
    setActiveModule("sip-setup");

    showToast(
      "success",
      "SIP trunk unassigned",
      `${numberProfile.phoneNumber} was removed from ${assignedTrunk.name}. Select or create another trunk.`,
    );
  };

  const assignExistingTrunk = async () => {
    if (!selectedExistingTrunkId) {
      showToast(
        "error",
        "Select a SIP trunk",
        "Choose an existing SIP trunk before assigning this phone number.",
      );

      return;
    }

    const selectedTrunk = trunks.find(
      (trunk) => trunk.trunkId === selectedExistingTrunkId,
    );

    if (!selectedTrunk) {
      showToast(
        "error",
        "SIP trunk not found",
        "The selected SIP trunk is no longer available.",
      );

      return;
    }

    try {
      setIsSettingUpTrunk(true);

      await new Promise((resolve) => setTimeout(resolve, 700));

      linkNumberToTrunk(selectedTrunk);

      showToast(
        "success",
        "Number assigned to SIP trunk",
        `${numberProfile.phoneNumber} is now assigned to ${selectedTrunk.name}.`,
      );
    } finally {
      setIsSettingUpTrunk(false);
    }
  };

  const createAndAssignTrunk = async () => {
    const errors = {};

    const trunkName = trunkSetupForm.name.trim();

    if (trunkName.length < 3) {
      errors.name = "Enter a trunk name with at least 3 characters.";
    }

    const requiresOutboundAuthentication = ["outbound", "both"].includes(
      trunkSetupForm.direction,
    );

    const requiresInboundRouting = ["inbound", "both"].includes(
      trunkSetupForm.direction,
    );

    if (
      requiresOutboundAuthentication &&
      trunkSetupForm.authMode === "credentials" &&
      !trunkSetupForm.username.trim()
    ) {
      errors.username = "Enter a SIP username.";
    }

    if (
      requiresOutboundAuthentication &&
      trunkSetupForm.authMode === "credentials" &&
      trunkSetupForm.password.length < 8
    ) {
      errors.password = "Use a SIP password with at least 8 characters.";
    }

    if (
      requiresOutboundAuthentication &&
      trunkSetupForm.authMode === "ip_acl" &&
      !trunkSetupForm.ipAddress.trim()
    ) {
      errors.ipAddress = "Enter the static public IP address.";
    }

    if (requiresInboundRouting && !trunkSetupForm.originationUri.trim()) {
      errors.originationUri =
        "Enter the SIP URI where inbound calls should be delivered.";
    }

    if (Object.keys(errors).length > 0) {
      setTrunkSetupErrors(errors);
      return;
    }

    try {
      setIsSettingUpTrunk(true);

      await new Promise((resolve) => setTimeout(resolve, 1000));

      const now = new Date().toISOString();
      const newTrunkId = createId("trunk");

      const newTrunk = {
        trunkId: newTrunkId,
        accountId: numberProfile.accountId,

        name: trunkName,
        description: `SIP trunk for ${numberProfile.phoneNumber}`,

        sipDomain: `${newTrunkId}.sip.vobiz.ai`,

        status: "active",
        direction: trunkSetupForm.direction,

        authMode: trunkSetupForm.authMode,

        credentials:
          requiresOutboundAuthentication &&
          trunkSetupForm.authMode === "credentials"
            ? [
                {
                  username: trunkSetupForm.username.trim(),
                  configured: true,
                },
              ]
            : [],

        ipAcls:
          requiresOutboundAuthentication && trunkSetupForm.authMode === "ip_acl"
            ? [
                {
                  ipAddress: trunkSetupForm.ipAddress.trim(),
                  enabled: true,
                },
              ]
            : [],

        originationUris: requiresInboundRouting
          ? [
              {
                uri: trunkSetupForm.originationUri.trim(),
                priority: 1,
                weight: 100,
              },
            ]
          : [],

        concurrentCallsLimit: 10,
        cpsLimit: 2,

        transport: trunkSetupForm.transport,
        secure: Boolean(trunkSetupForm.secure),

        assignedNumberIds: [],
        assignedNumbers: [],

        createdAt: now,
        updatedAt: now,
      };

      linkNumberToTrunk(newTrunk);

      setTrunkSetupForm(emptyTrunkSetupForm);

      setTrunkSetupErrors({});

      showToast(
        "success",
        "SIP trunk created and assigned",
        `${newTrunk.name} was created and ${numberProfile.phoneNumber} was assigned successfully.`,
      );
    } catch (error) {
      console.error("SIP trunk setup failed:", error);

      showToast(
        "error",
        "SIP setup failed",
        "The SIP trunk could not be created or assigned.",
      );
    } finally {
      setIsSettingUpTrunk(false);
    }
  };

  const startDirectionEditing = () => {
    if (!numberProfile || !assignedTrunk) {
      setActiveModule("sip-setup");

      showToast(
        "error",
        "SIP setup required",
        "Assign this phone number to a SIP trunk before changing call direction.",
      );

      return;
    }

    if (trunkServiceActive) {
      setDirectionChangeModalOpen(true);
      return;
    }

    setDraftDirection(assignedTrunk.direction || "both");
    setIsEditingDirection(true);
  };

  const disableTrunkAndStartDirectionEditing = async () => {
    if (!numberProfile || !assignedTrunk) {
      setDirectionChangeModalOpen(false);
      return;
    }

    try {
      setIsUpdatingTrunkService(true);

      /*
      PRODUCTION API CALL:

      await updateSipTrunkStatus(assignedTrunk.trunkId, {
        status: "inactive",
      });
    */

      // Remove after connecting the real API.
      await new Promise((resolve) => setTimeout(resolve, 700));

      const updatedAt = new Date().toISOString();

      const updatedTrunk = {
        ...assignedTrunk,
        status: "inactive",
        updatedAt,
      };

      const updatedTrunks = trunks.map((trunk) =>
        trunk.trunkId === updatedTrunk.trunkId ? updatedTrunk : trunk,
      );

      persistTrunkDirectory(updatedTrunks);

      setDraftDirection(updatedTrunk.direction || "both");
      setIsEditingDirection(true);
      setDirectionChangeModalOpen(false);

      showToast(
        "success",
        "SIP trunk service disabled",
        `${updatedTrunk.name} is inactive. You can now select and save a new call direction.`,
      );
    } catch (error) {
      console.error("Unable to disable SIP trunk service:", error);

      showToast(
        "error",
        "Unable to disable SIP trunk",
        "The SIP trunk service could not be disabled. Call direction was not changed.",
      );
    } finally {
      setIsUpdatingTrunkService(false);
    }
  };

  const cancelDirectionEditing = () => {
    setDraftDirection(assignedTrunk?.direction || "both");
    setIsEditingDirection(false);
  };

  const saveProfileCallDirection = async () => {
    if (!numberProfile || !assignedTrunk) {
      return;
    }

    const allowedDirections = ["inbound", "outbound", "both"];

    if (!allowedDirections.includes(draftDirection)) {
      showToast(
        "error",
        "Invalid call direction",
        "Select a valid call direction before saving.",
      );

      return;
    }

    if (trunkServiceActive) {
      showToast(
        "error",
        "SIP trunk service is active",
        "Disable the assigned SIP trunk service before saving a new direction.",
      );

      return;
    }

    if (draftDirection === assignedTrunk.direction) {
      setIsEditingDirection(false);

      showToast(
        "info",
        "No changes detected",
        "The selected call direction is already configured.",
      );

      return;
    }

    try {
      setIsSavingDirection(true);

      /*
      PRODUCTION API CALL:

      const response = await updateSipTrunkDirection(
        assignedTrunk.trunkId,
        {
          direction: draftDirection,
        },
      );

      const serverTrunk = response.data?.trunk;
    */

      // Remove this delay after connecting the real API.
      await new Promise((resolve) => setTimeout(resolve, 700));

      const updatedAt = new Date().toISOString();

      const updatedTrunk = {
        ...assignedTrunk,
        direction: draftDirection,
        updatedAt,
      };

      const updatedTrunks = trunks.map((trunk) =>
        trunk.trunkId === updatedTrunk.trunkId ? updatedTrunk : trunk,
      );

      persistTrunkDirectory(updatedTrunks);

      persistNumberProfile({
        ...numberProfile,
        updatedAt,
      });

      setIsEditingDirection(false);

      showToast(
        "success",
        "Call direction updated",
        `${updatedTrunk.name} was updated successfully. No new SIP trunk or server was created.`,
      );
    } catch (error) {
      console.error("Unable to update call direction:", error);

      showToast(
        "error",
        "Direction update failed",
        "The existing SIP trunk could not be updated. No configuration was changed.",
      );
    } finally {
      setIsSavingDirection(false);
    }
  };

  const toggleProfileCallService = () => {
    if (!numberProfile || !assignedTrunk) {
      setActiveModule("sip-setup");

      showToast(
        "error",
        "SIP setup required",
        "Assign this phone number to a SIP trunk before changing trunk service status.",
      );

      return;
    }

    const nextStatus =
      assignedTrunk.status === "active" ? "inactive" : "active";

    const updatedTrunk = {
      ...assignedTrunk,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    };

    persistTrunkDirectory(
      trunks.map((trunk) =>
        trunk.trunkId === updatedTrunk.trunkId ? updatedTrunk : trunk,
      ),
    );

    showToast(
      "success",

      nextStatus === "active" ? "SIP trunk enabled" : "SIP trunk disabled",
      `${updatedTrunk.name} is now ${nextStatus}.`,
    );
  };
  const wallet = useMemo(() => {
    return {
      balance: Number(accountWallet?.balance || 0),

      monthlySpend: Number(accountWallet?.monthlySpend || 0),

      lowBalanceThreshold: Number(accountWallet?.lowBalanceThreshold || 0),

      currency: accountWallet?.currency || "INR",
    };
  }, [accountWallet]);

  const billing = numberProfile?.billing || {};

  const kyc = accountKyc || numberProfile?.kyc || {};

  const callDirection = assignedTrunk?.direction || "inbound";

  const numberSubscriptionActive = numberProfile?.status === "active";

  const trunkServiceActive = assignedTrunk?.status === "active";

  const callServiceActive = numberSubscriptionActive && trunkServiceActive;

  const inboundServiceEnabled =
    callServiceActive && ["inbound", "both"].includes(callDirection);

  const outboundServiceEnabled =
    callServiceActive && ["outbound", "both"].includes(callDirection);

  const directionLabels = {
    inbound: "Inbound Only",
    outbound: "Outbound Only",
    both: "Inbound & Outbound",
  };

  const callDirectionLabel =
    directionLabels[callDirection] || "Inbound & Outbound";

  const draftDirectionLabel =
    directionLabels[draftDirection] || "Inbound & Outbound";

  const assignedTrunkNumberCount =
    assignedTrunk?.assignedNumberIds?.length || 0;

  const paymentHistory = useMemo(() => {
    return [...(numberProfile?.paymentHistory || [])]
      .filter((transaction) => transaction.type !== "wallet_topup")
      .sort(
        (first, second) =>
          new Date(second.paidAt).getTime() - new Date(first.paidAt).getTime(),
      );
  }, [numberProfile]);

  const walletTransactions = useMemo(() => {
    return [...accountTransactions]
      .filter(
        (transaction) =>
          transaction.type === "wallet_topup" ||
          transaction.method === "wallet",
      )
      .sort(
        (first, second) =>
          new Date(second.paidAt).getTime() - new Date(first.paidAt).getTime(),
      );
  }, [accountTransactions]);

  const assignedNumber = numberProfile?.phoneNumber || "Not assigned";

  const hasCallActivity =
    isTrunkAssigned && Number(numberProfile?.callSummary?.totalCalls || 0) > 0;

  const dashboardData = useMemo(() => {
    if (hasCallActivity) {
      return mockDashboardData;
    }

    return {
      calls: {
        total_calls: 0,
        answered_calls: 0,
        total_minutes: 0,
        total_cost: 0,
      },

      traffic: {
        inbound: {
          total_calls: 0,
          answered_calls: 0,
          total_minutes: 0,
          total_cost: 0,
        },

        outbound: {
          total_calls: 0,
          answered_calls: 0,
          total_minutes: 0,
          total_cost: 0,
        },
      },

      time_series: [],
    };
  }, [hasCallActivity]);

  const callLogs = useMemo(() => {
    return hasCallActivity ? createMockCallLogs(assignedNumber) : [];
  }, [assignedNumber, hasCallActivity]);
  const filteredCallLogs = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      return callLogs;
    }

    return callLogs.filter((item) => {
      return [
        item.contactName,
        item.from,
        item.to,
        item.direction,
        item.status,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(normalizedSearch),
      );
    });
  }, [callLogs, search]);

  const resetWalletPaymentForm = () => {
    setWalletAmount("");
    setWalletPaymentMethod("upi");

    setSelectedUpiApp("");
    setUpiId("");

    setCardForm(emptyCardForm);

    setSelectedBank("");
    setWalletPaymentError("");
  };

  const openWalletModal = () => {
    resetWalletPaymentForm();
    setWalletModalOpen(true);
  };

  const closeWalletModal = () => {
    if (isProcessing) return;

    setWalletModalOpen(false);
    resetWalletPaymentForm();
  };

  const changeWalletPaymentMethod = (method) => {
    setWalletPaymentMethod(method);
    setWalletPaymentError("");

    if (method !== "upi") {
      setSelectedUpiApp("");
      setUpiId("");
    }

    if (method !== "card") {
      setCardForm(emptyCardForm);
    }

    if (method !== "net_banking") {
      setSelectedBank("");
    }
  };

  const updateCardField = (field, value) => {
    let formattedValue = value;

    if (field === "holderName") {
      formattedValue = value.replace(/[^a-zA-Z\s.'-]/g, "").slice(0, 60);
    }

    if (field === "cardNumber") {
      formattedValue = value
        .replace(/\D/g, "")
        .slice(0, 16)
        .replace(/(\d{4})(?=\d)/g, "$1 ");
    }

    if (field === "expiry") {
      const digits = value.replace(/\D/g, "").slice(0, 4);

      formattedValue =
        digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    }

    if (field === "cvv") {
      formattedValue = value.replace(/\D/g, "").slice(0, 3);
    }

    setCardForm((previous) => ({
      ...previous,
      [field]: formattedValue,
    }));

    setWalletPaymentError("");
  };

  const validateCardExpiry = (expiryValue) => {
    if (!/^\d{2}\/\d{2}$/.test(expiryValue)) {
      return {
        valid: false,
        message: "Enter a valid expiry date in MM/YY format.",
      };
    }

    const [monthValue, yearValue] = expiryValue.split("/");

    const month = Number(monthValue);
    const year = Number(`20${yearValue}`);

    if (month < 1 || month > 12) {
      return {
        valid: false,
        message: "Enter a valid expiry month.",
      };
    }

    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    if (year < currentYear || (year === currentYear && month < currentMonth)) {
      return {
        valid: false,
        message: "The card expiry date has already passed.",
      };
    }

    return {
      valid: true,
      message: "",
    };
  };

  const validateWalletPayment = () => {
    const enteredAmount = Number(walletAmount);

    if (!Number.isFinite(enteredAmount) || enteredAmount < 100) {
      setWalletPaymentError(
        "Enter a valid top-up amount. Minimum amount is ₹100.",
      );

      return false;
    }

    if (enteredAmount > 100000) {
      setWalletPaymentError("The maximum static top-up amount is ₹1,00,000.");

      return false;
    }

    if (walletPaymentMethod === "upi") {
      if (!selectedUpiApp) {
        setWalletPaymentError("Select a UPI application.");

        return false;
      }

      if (!upiId.trim()) {
        setWalletPaymentError("Enter your UPI ID.");

        return false;
      }

      const validUpiId = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9._-]{2,}$/;

      if (!validUpiId.test(upiId.trim())) {
        setWalletPaymentError("Enter a valid UPI ID, for example name@bank.");

        return false;
      }
    }

    if (walletPaymentMethod === "card") {
      const rawCardNumber = cardForm.cardNumber.replace(/\s/g, "");

      if (!cardForm.holderName.trim()) {
        setWalletPaymentError("Enter the cardholder name.");

        return false;
      }

      if (!/^\d{16}$/.test(rawCardNumber)) {
        setWalletPaymentError("Enter a valid 16-digit card number.");

        return false;
      }

      const expiryValidation = validateCardExpiry(cardForm.expiry);

      if (!expiryValidation.valid) {
        setWalletPaymentError(expiryValidation.message);

        return false;
      }

      if (!/^\d{3}$/.test(cardForm.cvv)) {
        setWalletPaymentError("Enter a valid 3-digit CVV.");

        return false;
      }
    }

    if (walletPaymentMethod === "net_banking") {
      if (!selectedBank) {
        setWalletPaymentError("Select your bank.");

        return false;
      }
    }

    setWalletPaymentError("");

    return true;
  };

  const getSelectedPaymentLabel = () => {
    if (walletPaymentMethod === "upi") {
      const selectedApp = UPI_APPS.find((app) => app.id === selectedUpiApp);

      return selectedApp?.label || "UPI";
    }

    if (walletPaymentMethod === "card") {
      const lastFour = cardForm.cardNumber.replace(/\s/g, "").slice(-4);

      return lastFour ? `Card ending ${lastFour}` : "Card";
    }

    if (walletPaymentMethod === "net_banking") {
      const bank = ALL_BANKS.find((item) => item.id === selectedBank);

      return bank?.label || "Net Banking";
    }

    return "Payment";
  };

  const handleAddBalance = async () => {
    if (!validateWalletPayment()) {
      return;
    }

    const enteredAmount = Number(walletAmount);

    setIsProcessing(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));

      const transactionDate = new Date().toISOString();
      const transactionId = `WALLET-TOPUP-${Date.now()}`;

      const paymentMethodLabel = getSelectedPaymentLabel();

      const topupTransaction = {
        id: transactionId,
        reference: transactionId,

        accountId: numberProfile.accountId,
        customerId: numberProfile.customerId,

        type: "wallet_topup",
        title: "Account Wallet Top-up",
        source: "account_wallet",

        amount: enteredAmount,

        method: walletPaymentMethod,
        paymentMethodLabel,

        upiApp: walletPaymentMethod === "upi" ? selectedUpiApp : null,

        upiId: walletPaymentMethod === "upi" ? upiId.trim() : null,

        bank: walletPaymentMethod === "net_banking" ? selectedBank : null,

        cardLastFour:
          walletPaymentMethod === "card"
            ? cardForm.cardNumber.replace(/\s/g, "").slice(-4)
            : null,

        status: "paid",
        paidAt: transactionDate,
      };

      const currentAccountWallet = readLocalStorage(
        CUSTOMER_WALLET_STORAGE_KEY,
        {
          balance: 0,
          monthlySpend: 0,
          lowBalanceThreshold: 1000,
          currency: "INR",
        },
      );

      const nextAccountWallet = {
        ...currentAccountWallet,

        balance: Number(
          (Number(currentAccountWallet.balance || 0) + enteredAmount).toFixed(
            2,
          ),
        ),
      };

      const nextBalance = nextAccountWallet.balance;

      setAccountWallet(nextAccountWallet);

      writeLocalStorage(CUSTOMER_WALLET_STORAGE_KEY, nextAccountWallet);

      const allTransactions = readLocalStorage(
        CUSTOMER_TRANSACTION_STORAGE_KEY,
        [],
      );

      const updatedAccountTransactions = [topupTransaction, ...allTransactions];

      setAccountTransactions(updatedAccountTransactions);

      writeLocalStorage(
        CUSTOMER_TRANSACTION_STORAGE_KEY,
        updatedAccountTransactions,
      );

      setWalletModalOpen(false);
      resetWalletPaymentForm();

      showToast(
        "success",
        "Wallet balance added",
        `${formatCurrency(
          enteredAmount,
        )} was paid using ${paymentMethodLabel}. Available balance is ${formatCurrency(
          nextBalance,
        )}.`,
      );
    } catch (error) {
      console.error("Wallet top-up failed:", error);

      showToast(
        "error",
        "Payment failed",
        "The wallet top-up could not be completed.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const copySipDomain = async () => {
    if (!assignedTrunk?.sipDomain) {
      showToast(
        "info",
        "SIP setup required",
        "Create or assign a SIP trunk before copying a SIP domain.",
      );

      return;
    }

    try {
      await navigator.clipboard.writeText(assignedTrunk.sipDomain);

      showToast("success", "SIP domain copied", assignedTrunk.sipDomain);
    } catch {
      showToast(
        "info",
        "Copy unavailable",
        "Please copy the SIP domain manually.",
      );
    }
  };

  if (!numberProfile) {
    return (
      <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-10 text-center shadow-sm">
        <Server size={42} className="mx-auto text-slate-300" />

        <h1 className="mt-5 text-2xl font-bold text-[#0C1B3A]">
          Number profile not found
        </h1>

        <p className="mt-2 text-sm font-medium text-slate-500">
          Return to the phone number directory and open the number again.
        </p>

        <button
          type="button"
          onClick={() => navigate("/dashboard/gateway/agentcall")}
          className={`${primaryButtonClass} mt-6`}
        >
          <ArrowLeft size={17} />
          Back to Phone Numbers
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`fixed right-5 top-5 z-[150] w-[min(92vw,390px)] rounded-2xl border p-4 shadow-2xl ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50"
              : toast.type === "error"
                ? "border-red-200 bg-red-50"
                : "border-sky-200 bg-sky-50"
          }`}
        >
          <div className="flex items-start gap-3">
            <span
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                toast.type === "success"
                  ? "bg-emerald-600 text-white"
                  : toast.type === "error"
                    ? "bg-red-600 text-white"
                    : "bg-sky-600 text-white"
              }`}
            >
              <CheckCircle2 size={18} />
            </span>

            <div className="min-w-0 flex-1">
              <p className="font-bold text-[#0C1B3A]">{toast.title}</p>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-slate-400 transition hover:text-slate-700"
              aria-label="Close notification"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#0C1B3A] p-6 text-white shadow-xl sm:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <button
              type="button"
              onClick={() => navigate("/dashboard/gateway/agentcall")}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 transition hover:text-white"
            >
              <ArrowLeft size={17} />
              Back to Phone Numbers
            </button>

            <div className="mt-5 flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-[#E8C76A]">
                <PhoneCall size={22} />
              </span>

              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-bold tracking-tight">
                    {assignedNumber}
                  </h1>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                      numberProfile.status === "active"
                        ? "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/30"
                        : "bg-white/10 text-white/70 ring-1 ring-white/15"
                    }`}
                  >
                    {numberProfile.status}
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-300">
                  {numberProfile.name} · {numberProfile.city},{" "}
                  {numberProfile.state}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-slate-300">
                    {assignedTrunk?.sipDomain || "SIP setup required"}
                  </span>

                  {assignedTrunk?.sipDomain && (
                    <button
                      type="button"
                      onClick={copySipDomain}
                      className="grid h-8 w-8 place-items-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
                      aria-label="Copy SIP domain"
                    >
                      <Copy size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
                Account Wallet Balance
              </p>

              <p className="mt-2 text-2xl font-bold">
                {formatCurrency(wallet.balance)}
              </p>
            </div>

            <button
              type="button"
              onClick={openWalletModal}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#C89B3C] px-5 py-4 text-sm font-bold text-[#071126] transition hover:bg-[#D9AD50]"
            >
              <BadgeIndianRupee size={18} />
              Add Account Balance
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={PhoneCall}
          label="Total Calls"
          value={dashboardData.calls.total_calls}
          helper={`${dashboardData.calls.answered_calls} answered calls`}
          iconClassName="bg-[#0C1B3A]/10 text-[#0C1B3A]"
        />

        <StatCard
          icon={Clock3}
          label="Talk Time"
          value={formatMinutes(dashboardData.calls.total_minutes)}
          helper="Current billing period"
          iconClassName="bg-sky-100 text-sky-700"
        />

        <StatCard
          icon={BadgeIndianRupee}
          label="Call Charges"
          value={formatCurrency(dashboardData.calls.total_cost)}
          helper="Current usage cost"
          iconClassName="bg-violet-100 text-violet-700"
        />

        <StatCard
          icon={ShieldCheck}
          label="KYC Status"
          value={kyc.status === "verified" ? "Verified" : "Pending"}
          helper={kyc.legalBusinessName || "Business verification required"}
          iconClassName={
            kyc.status === "verified"
              ? "bg-emerald-100 text-emerald-700"
              : "bg-amber-100 text-amber-700"
          }
        />
      </section>

      <section className="rounded-[2rem] border border-[#E7E2D8] bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {profileModuleGroups.map((group) => (
            <div
              key={group.id}
              className="rounded-2xl border border-slate-200 bg-[#FBFAF7] p-3"
            >
              <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#C89B3C]">
                {group.label}
              </p>

              <div className="space-y-1.5">
                {group.modules.map((module) => {
                  const ModuleIcon = module.icon;
                  const active = activeModule === module.id;

                  return (
                    <button
                      key={module.id}
                      type="button"
                      onClick={() => {
                        setActiveModule(module.id);
                        setSearch("");
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                        active
                          ? "bg-[#0C1B3A] text-white shadow-sm"
                          : "text-slate-600 hover:bg-white hover:text-[#0C1B3A] hover:shadow-sm"
                      }`}
                    >
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                          active
                            ? "bg-white/10 text-[#E8C76A]"
                            : "bg-[#0C1B3A]/10 text-[#0C1B3A]"
                        }`}
                      >
                        <ModuleIcon size={16} />
                      </span>

                      <span className="min-w-0 truncate">{module.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {activeModule === "sip-setup" && (
        <div className="space-y-6">
          {isTrunkAssigned ? (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_380px]">
              <section className="rounded-[2rem] border border-[#E7E2D8] bg-white shadow-sm">
                <div className="border-b border-slate-100 px-6 py-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C89B3C]">
                    Current SIP Assignment
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
                    {assignedTrunk.name}
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    This phone number is assigned to a configured SIP trunk.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-x-8 px-6 py-4 md:grid-cols-2">
                  <div>
                    <DetailRow
                      label="SIP Domain"
                      value={assignedTrunk.sipDomain}
                    />

                    <DetailRow
                      label="Authentication"
                      value={
                        assignedTrunk.authMode === "ip_acl"
                          ? "IP Access Control"
                          : "SIP Credentials"
                      }
                    />

                    <DetailRow label="Direction" value={callDirectionLabel} />
                  </div>

                  <div>
                    <DetailRow
                      label="Transport"
                      value={String(
                        assignedTrunk.transport || "tls",
                      ).toUpperCase()}
                    />

                    <DetailRow label="Status" value={assignedTrunk.status} />

                    <DetailRow
                      label="Assigned On"
                      value={formatDateTime(numberProfile.linkedAt)}
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-[2rem] border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-600 text-white">
                  <CheckCircle2 size={22} />
                </span>

                <h2 className="mt-4 text-xl font-bold text-[#0C1B3A]">
                  SIP Setup Complete
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  The number is linked to {assignedTrunk.name}. You can now
                  configure call direction and trunk service status.
                </p>

                <button
                  type="button"
                  onClick={() => setActiveModule("call-settings")}
                  className={`${primaryButtonClass} mt-5 w-full`}
                >
                  <PhoneCall size={17} />
                  Open Call Settings
                </button>

                <button
                  type="button"
                  onClick={() => setChangeTrunkModalOpen(true)}
                  className={`${secondaryButtonClass} mt-3 w-full`}
                >
                  <Server size={17} />
                  Change SIP Trunk
                </button>
              </section>
            </div>
          ) : (
            <>
              <section className="rounded-[2rem] border border-amber-200 bg-amber-50 p-5 shadow-sm">
                <div className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amber-500 text-white">
                    <Server size={22} />
                  </span>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                      SIP Setup Required
                    </p>

                    <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
                      Assign {assignedNumber} to a SIP Trunk
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Choose an existing trunk or create a new trunk. Calling
                      remains unavailable until assignment is complete.
                    </p>
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <section className="rounded-[2rem] border border-[#E7E2D8] bg-white shadow-sm">
                  <div className="border-b border-slate-100 px-6 py-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C89B3C]">
                      Existing Trunk
                    </p>

                    <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
                      Assign an Existing SIP Trunk
                    </h2>
                  </div>

                  <div className="p-6">
                    {trunks.filter(
                      (trunk) =>
                        !numberProfile.accountId ||
                        trunk.accountId === numberProfile.accountId,
                    ).length > 0 ? (
                      <>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          SIP Trunk
                        </label>

                        <select
                          value={selectedExistingTrunkId}
                          onChange={(event) =>
                            setSelectedExistingTrunkId(event.target.value)
                          }
                          className={formControlClass}
                        >
                          <option value="">Select an existing trunk</option>

                          {trunks
                            .filter(
                              (trunk) =>
                                !numberProfile.accountId ||
                                trunk.accountId === numberProfile.accountId,
                            )
                            .map((trunk) => (
                              <option key={trunk.trunkId} value={trunk.trunkId}>
                                {trunk.name} · {trunk.sipDomain}
                              </option>
                            ))}
                        </select>

                        <button
                          type="button"
                          onClick={assignExistingTrunk}
                          disabled={isSettingUpTrunk}
                          className={`${primaryButtonClass} mt-5 w-full`}
                        >
                          {isSettingUpTrunk ? (
                            <>
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                              Assigning Trunk
                            </>
                          ) : (
                            <>
                              <Server size={17} />
                              Assign Selected Trunk
                            </>
                          )}
                        </button>
                      </>
                    ) : (
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
                        <Server size={32} className="mx-auto text-slate-300" />

                        <p className="mt-3 text-sm font-bold text-[#0C1B3A]">
                          No existing SIP trunks
                        </p>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                          Create the first trunk using the new trunk form.
                        </p>
                      </div>
                    )}
                  </div>
                </section>

                <section className="rounded-[2rem] border border-[#E7E2D8] bg-white shadow-sm">
                  <div className="border-b border-slate-100 px-6 py-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C89B3C]">
                      New Trunk
                    </p>

                    <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
                      Create and Assign SIP Trunk
                    </h2>
                  </div>

                  <div className="space-y-5 p-6">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Trunk Name
                        <span className="ml-1 text-red-500">*</span>
                      </label>

                      <input
                        value={trunkSetupForm.name}
                        onChange={(event) =>
                          updateTrunkSetupField("name", event.target.value)
                        }
                        placeholder="Example: Sales SIP Trunk"
                        className={formControlClass}
                      />

                      {trunkSetupErrors.name && (
                        <p className="mt-2 text-xs font-semibold text-red-600">
                          {trunkSetupErrors.name}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Call Direction
                        </label>

                        <select
                          value={trunkSetupForm.direction}
                          onChange={(event) =>
                            updateTrunkSetupField(
                              "direction",
                              event.target.value,
                            )
                          }
                          className={formControlClass}
                        >
                          <option value="inbound">Inbound Only</option>

                          <option value="outbound">Outbound Only</option>

                          <option value="both">Inbound & Outbound</option>
                        </select>
                      </div>

                      {["inbound", "both"].includes(
                        trunkSetupForm.direction,
                      ) && (
                        <div>
                          <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Inbound Origination URI
                          </label>

                          <select
                            value={trunkSetupForm.authMode}
                            onChange={(event) =>
                              updateTrunkSetupField(
                                "authMode",
                                event.target.value,
                              )
                            }
                            className={formControlClass}
                          >
                            <option value="credentials">SIP Credentials</option>

                            <option value="ip_acl">IP Access Control</option>
                          </select>
                        </div>
                      )}
                    </div>

                    {trunkSetupForm.authMode === "credentials" ? (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-semibold text-slate-700">
                            SIP Username
                          </label>

                          <input
                            value={trunkSetupForm.username}
                            onChange={(event) =>
                              updateTrunkSetupField(
                                "username",
                                event.target.value,
                              )
                            }
                            placeholder="sales_user"
                            className={formControlClass}
                          />

                          {trunkSetupErrors.username && (
                            <p className="mt-2 text-xs font-semibold text-red-600">
                              {trunkSetupErrors.username}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold text-slate-700">
                            SIP Password
                          </label>

                          <input
                            type="password"
                            value={trunkSetupForm.password}
                            onChange={(event) =>
                              updateTrunkSetupField(
                                "password",
                                event.target.value,
                              )
                            }
                            placeholder="Minimum 8 characters"
                            className={formControlClass}
                          />

                          {trunkSetupErrors.password && (
                            <p className="mt-2 text-xs font-semibold text-red-600">
                              {trunkSetupErrors.password}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Static Public IP
                        </label>

                        <input
                          value={trunkSetupForm.ipAddress}
                          onChange={(event) =>
                            updateTrunkSetupField(
                              "ipAddress",
                              event.target.value,
                            )
                          }
                          placeholder="Example: 203.0.113.10"
                          className={formControlClass}
                        />

                        {trunkSetupErrors.ipAddress && (
                          <p className="mt-2 text-xs font-semibold text-red-600">
                            {trunkSetupErrors.ipAddress}
                          </p>
                        )}
                      </div>
                    )}

                    {["outbound", "both"].includes(
                      trunkSetupForm.direction,
                    ) && (
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Origination URI
                        </label>

                        <input
                          value={trunkSetupForm.originationUri}
                          onChange={(event) =>
                            updateTrunkSetupField(
                              "originationUri",
                              event.target.value,
                            )
                          }
                          placeholder="sip:agent-or-pbx.example.com"
                          className={formControlClass}
                        />

                        {trunkSetupErrors.originationUri && (
                          <p className="mt-2 text-xs font-semibold text-red-600">
                            {trunkSetupErrors.originationUri}
                          </p>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={createAndAssignTrunk}
                      disabled={isSettingUpTrunk}
                      className={`${primaryButtonClass} w-full`}
                    >
                      {isSettingUpTrunk ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Creating SIP Trunk
                        </>
                      ) : (
                        <>
                          <Server size={17} />
                          Create and Assign Trunk
                        </>
                      )}
                    </button>
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
      )}

      {activeModule === "number-billing" && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_380px]">
          <section className="rounded-[2rem] border border-[#E7E2D8] bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C89B3C]">
                Number Information
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
                Subscription Details
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-x-8 px-6 py-4 md:grid-cols-2">
              <div>
                <DetailRow label="Phone Number" value={assignedNumber} />

                <DetailRow label="Number Name" value={numberProfile.name} />

                <DetailRow
                  label="Number Type"
                  value={numberProfile.numberType}
                />

                <DetailRow label="Status" value={numberProfile.status} />

                <DetailRow
                  label="Call Service"
                  value={callServiceActive ? "Active" : "Inactive"}
                />

                <DetailRow label="Country" value={numberProfile.country} />
              </div>

              <div>
                <DetailRow label="City" value={numberProfile.city} />

                <DetailRow label="State" value={numberProfile.state} />

                <DetailRow
                  label="SIP Assignment"
                  value={isTrunkAssigned ? "Assigned" : "Setup Required"}
                />

                <DetailRow
                  label="SIP Domain"
                  value={assignedTrunk?.sipDomain || "Not assigned"}
                />

                <DetailRow
                  label="Transport"
                  value={
                    String(assignedTrunk?.transport || "").toUpperCase() ||
                    "Not configured"
                  }
                />

                <DetailRow label="Call Direction" value={callDirectionLabel} />

                <DetailRow
                  label="Purchased On"
                  value={formatDateTime(numberProfile.createdAt)}
                />
              </div>
            </div>
          </section>

          <section className="rounded-[2rem] border border-[#E7E2D8] bg-[#F8F5EF] p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C89B3C]">
              Monthly Billing
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
              Renewal Summary
            </h2>

            <div className="mt-5 space-y-3 rounded-2xl bg-white p-5">
              <DetailRow
                label="Monthly Rental"
                value={formatCurrency(billing.monthlyRental)}
              />

              <DetailRow
                label="GST Amount"
                value={formatCurrency(billing.gstAmount)}
              />

              <DetailRow
                label="Renewal Amount"
                value={formatCurrency(billing.renewalAmount)}
              />

              <DetailRow
                label="Auto Renewal"
                value={billing.autoRenew ? "Enabled" : "Disabled"}
              />

              <DetailRow
                label="Payment Method"
                value={
                  billing.renewalPaymentMethod === "wallet"
                    ? "Wallet Auto Debit"
                    : "Manual Payment"
                }
              />

              <DetailRow
                label="Next Renewal"
                value={formatDateTime(billing.nextRenewalDate)}
              />
            </div>

            <button
              type="button"
              onClick={openWalletModal} 
              className={`${primaryButtonClass} mt-5 w-full`}
            >
              <WalletCards size={17} />
              Add Account Wallet Balance
            </button>
          </section>
        </div>
      )}
      {activeModule === "call-settings" && !isTrunkAssigned && (
        <section className="rounded-[2rem] border border-amber-200 bg-amber-50 p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amber-500 text-white">
              <Server size={22} />
            </span>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                SIP Setup Required
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
                Assign This Number to a SIP Trunk
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Call direction and trunk service controls are available only
                after the phone number is linked to a configured SIP trunk.
              </p>

              <button
                type="button"
                onClick={() => setActiveModule("sip-setup")}
                className={`${primaryButtonClass} mt-5`}
              >
                <Server size={17} />
                Complete SIP Setup
              </button>
            </div>
          </div>
        </section>
      )}

      {activeModule === "call-settings" && isTrunkAssigned && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_380px]">
          {/* Call Direction */}
          <section className="rounded-[2rem] border border-[#E7E2D8] bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C89B3C]">
                  Call Configuration
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
                  SIP Trunk Direction
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  The direction is fixed after SIP setup. Disable call service
                  and use Change Direction only when routing requirements
                  change.
                </p>
              </div>

              {!isEditingDirection ? (
                <button
                  type="button"
                  onClick={startDirectionEditing}
                  disabled={isSavingDirection || isUpdatingTrunkService}
                  title={
                    trunkServiceActive
                      ? "The SIP trunk service will be disabled after confirmation"
                      : "Change SIP trunk direction"
                  }
                  className={`${secondaryButtonClass} shrink-0`}
                >
                  {isUpdatingTrunkService ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700" />
                      Disabling Service
                    </>
                  ) : (
                    <>
                      <PhoneCall size={17} />
                      Change Direction
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={cancelDirectionEditing}
                  disabled={isSavingDirection}
                  className={`${secondaryButtonClass} shrink-0`}
                >
                  <X size={17} />
                  Cancel Change
                </button>
              )}
            </div>

            <div className="p-6">
              {trunkServiceActive && (
                <div className="mb-5 flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-500 text-white">
                      <LockKeyhole size={18} />
                    </span>

                    <div>
                      <p className="text-sm font-bold text-amber-900">
                        Direction configuration is locked
                      </p>

                      <p className="mt-1 text-sm leading-6 text-amber-800">
                        The SIP trunk is currently active. Select Change
                        Direction and confirm to disable the trunk safely before
                        editing.
                      </p>

                      {!numberSubscriptionActive && (
                        <p className="mt-2 text-xs font-semibold text-amber-700">
                          The phone number is suspended, but the linked SIP
                          trunk is still active.
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={startDirectionEditing}
                    disabled={isUpdatingTrunkService}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <LockKeyhole size={15} />
                    Disable & Edit
                  </button>
                </div>
              )}

              {assignedTrunkNumberCount > 1 && (
                <div className="mb-5 flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-600 text-white">
                    <Server size={18} />
                  </span>

                  <div>
                    <p className="text-sm font-bold text-sky-900">
                      Shared SIP trunk
                    </p>

                    <p className="mt-1 text-sm leading-6 text-sky-800">
                      This trunk is assigned to {assignedTrunkNumberCount} phone
                      numbers. Changing its direction affects every number
                      connected to this trunk.
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {[
                  {
                    value: "inbound",
                    label: "Inbound Only",
                    description:
                      "Receive incoming customer calls on this trunk.",
                    icon: PhoneIncoming,
                  },
                  {
                    value: "outbound",
                    label: "Outbound Only",
                    description:
                      "Make outgoing business calls through this trunk.",
                    icon: PhoneOutgoing,
                  },
                  {
                    value: "both",
                    label: "Inbound & Outbound",
                    description:
                      "Receive incoming calls and make outgoing calls.",
                    icon: PhoneCall,
                  },
                ].map((option) => {
                  const DirectionIcon = option.icon;

                  const displayedDirection = isEditingDirection
                    ? draftDirection
                    : callDirection;

                  const selected = displayedDirection === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        if (!isEditingDirection || isSavingDirection) {
                          return;
                        }

                        setDraftDirection(option.value);
                      }}
                      disabled={!isEditingDirection || isSavingDirection}
                      className={`relative rounded-[1.5rem] border p-5 text-left transition ${
                        selected
                          ? "border-[#C89B3C] bg-[#C89B3C]/10 shadow-sm ring-4 ring-[#C89B3C]/5"
                          : "border-slate-200 bg-white"
                      } ${
                        isEditingDirection
                          ? "cursor-pointer hover:border-[#C89B3C]/50 hover:bg-[#FBF8F2]"
                          : "cursor-default"
                      } disabled:opacity-100`}
                    >
                      {selected && (
                        <span className="absolute right-4 top-4 grid h-7 w-7 place-items-center rounded-full bg-[#0C1B3A] text-white">
                          <Check size={15} />
                        </span>
                      )}

                      <span
                        className={`grid h-12 w-12 place-items-center rounded-2xl ${
                          selected
                            ? "bg-[#0C1B3A] text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <DirectionIcon size={21} />
                      </span>

                      <h3 className="mt-4 text-base font-bold text-[#0C1B3A]">
                        {option.label}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        {option.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F8F5EF] p-5">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                      {isEditingDirection
                        ? "Pending Configuration"
                        : "Current Configuration"}
                    </p>

                    <p className="mt-2 text-lg font-bold text-[#0C1B3A]">
                      {isEditingDirection
                        ? draftDirectionLabel
                        : callDirectionLabel}
                    </p>

                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      {isEditingDirection
                        ? draftDirection === callDirection
                          ? "Select a different direction to enable saving."
                          : `The saved direction will change from ${callDirectionLabel} to ${draftDirectionLabel}.`
                        : "This is the direction currently saved on the SIP trunk."}
                    </p>
                  </div>

                  {isEditingDirection ? (
                    <button
                      type="button"
                      onClick={saveProfileCallDirection}
                      disabled={
                        isSavingDirection ||
                        draftDirection === callDirection ||
                        trunkServiceActive
                      }
                      className={primaryButtonClass}
                    >
                      {isSavingDirection ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Saving Direction
                        </>
                      ) : (
                        <>
                          <Check size={17} />
                          Save Direction
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="w-fit rounded-full bg-[#0C1B3A] px-4 py-2 text-xs font-bold text-white">
                      {callDirectionLabel}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>
          {/* Service Status */}
          <section
            className={`rounded-[2rem] border p-5 shadow-sm ${
              trunkServiceActive
                ? "border-emerald-200 bg-emerald-50"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <span
              className={`grid h-12 w-12 place-items-center rounded-2xl ${
                trunkServiceActive
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-400 text-white"
              }`}
            >
              <PhoneCall size={22} />
            </span>

            <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
              SIP Trunk Service
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
              {trunkServiceActive
                ? "SIP Trunk Service Active"
                : "SIP Trunk Service Inactive"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              {trunkServiceActive
                ? "The assigned SIP trunk is enabled. Disable it before changing call direction."
                : "The assigned SIP trunk is inactive. Call direction can now be changed safely."}
            </p>

            {!numberSubscriptionActive && (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-bold text-amber-900">
                  Number subscription suspended
                </p>

                <p className="mt-1 text-xs leading-5 text-amber-800">
                  This phone number cannot place or receive calls even when the
                  SIP trunk service is active.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={toggleProfileCallService}
              disabled={isUpdatingTrunkService || isSavingDirection}
              className={`mt-5 flex w-full items-center justify-between gap-4 rounded-2xl border px-4 py-3.5 transition disabled:cursor-not-allowed disabled:opacity-60 ${
                trunkServiceActive
                  ? "border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-100"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center gap-3">
                <span
                  className={`h-3 w-3 rounded-full ${
                    trunkServiceActive ? "bg-emerald-500" : "bg-slate-400"
                  }`}
                />

                <span className="text-sm font-bold">
                  {trunkServiceActive
                    ? "Trunk Service Active"
                    : "Trunk Service Inactive"}
                </span>
              </span>

              <span
                className={`relative h-6 w-11 rounded-full transition ${
                  trunkServiceActive ? "bg-emerald-500" : "bg-slate-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                    trunkServiceActive ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </span>
            </button>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-2xl bg-white/80 p-4">
                <div className="flex items-center gap-3">
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-xl ${
                      inboundServiceEnabled
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    <PhoneIncoming size={17} />
                  </span>

                  <span className="text-sm font-semibold text-slate-700">
                    Inbound Calls
                  </span>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    inboundServiceEnabled
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {inboundServiceEnabled ? "Enabled" : "Disabled"}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-white/80 p-4">
                <div className="flex items-center gap-3">
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-xl ${
                      outboundServiceEnabled
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    <PhoneOutgoing size={17} />
                  </span>

                  <span className="text-sm font-semibold text-slate-700">
                    Outbound Calls
                  </span>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    outboundServiceEnabled
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {outboundServiceEnabled ? "Enabled" : "Disabled"}
                </span>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-white/70 bg-white/70 p-4">
              <p className="text-xs font-semibold text-slate-500">
                Assigned Number
              </p>

              <p className="mt-1 text-base font-bold text-[#0C1B3A]">
                {assignedNumber}
              </p>

              <p className="mt-1 text-xs font-medium text-slate-500">
                {assignedTrunk?.sipDomain || "SIP setup required"}
              </p>
            </div>
          </section>
        </div>
      )}

      {activeModule === "business-kyc" && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_380px]">
          <section className="rounded-[2rem] border border-[#E7E2D8] bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C89B3C]">
                Customer Verification
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
                Business & KYC Details
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-x-8 px-6 py-4 md:grid-cols-2">
              <div>
                <DetailRow
                  label="Legal Business Name"
                  value={kyc.legalBusinessName}
                />

                <DetailRow
                  label="Business Category"
                  value={kyc.businessCategoryLabel}
                />

                <DetailRow
                  label="Business Type"
                  value={kyc.businessTypeLabel}
                />

                <DetailRow label="KYC Status" value={kyc.status} />
              </div>

              <div>
                <DetailRow label="PAN Number" value={kyc.panNumber} />

                <DetailRow label="GST Number" value={kyc.gstNumber} />

                <DetailRow label="CIN Number" value={kyc.cinNumber} />

                <DetailRow
                  label="Verified On"
                  value={formatDateTime(kyc.verifiedAt)}
                />
              </div>
            </div>
          </section>

          <section
            className={`rounded-[2rem] border p-5 shadow-sm ${
              kyc.status === "verified"
                ? "border-emerald-200 bg-emerald-50"
                : "border-amber-200 bg-amber-50"
            }`}
          >
            <span
              className={`grid h-12 w-12 place-items-center rounded-2xl ${
                kyc.status === "verified"
                  ? "bg-emerald-600 text-white"
                  : "bg-amber-500 text-white"
              }`}
            >
              <ShieldCheck size={22} />
            </span>

            <h2 className="mt-4 text-xl font-bold text-[#0C1B3A]">
              {kyc.status === "verified" ? "KYC Verified" : "KYC Pending"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              {kyc.status === "verified"
                ? "Your business verification is complete and the number is active."
                : "Complete KYC to activate number services."}
            </p>

            <div className="mt-5 space-y-3">
              {[
                ["PAN Document", kyc.documents?.pan?.name],
                ["GST Document", kyc.documents?.gst?.name],
                ["CIN Document", kyc.documents?.cin?.name],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/60 bg-white/70 p-4"
                >
                  <div className="flex items-start gap-3">
                    <FileText size={18} className="mt-0.5 text-[#0C1B3A]" />

                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-500">
                        {label}
                      </p>

                      <p className="mt-1 break-words text-sm font-bold text-[#0C1B3A]">
                        {value || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeModule === "payment-history" && (
        <section className="rounded-[2rem] border border-[#E7E2D8] bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C89B3C]">
              Billing History
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
              Payment History
            </h2>
          </div>

          {paymentHistory.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {paymentHistory.map((transaction) => (
                <article
                  key={transaction.id}
                  className="px-6 py-4 transition hover:bg-[#FBF8F2]"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-start gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#0C1B3A]/10 text-[#0C1B3A]">
                        {transaction.type === "wallet_topup" ? (
                          <WalletCards size={18} />
                        ) : transaction.type === "monthly_renewal" ? (
                          <Clock3 size={18} />
                        ) : (
                          <PhoneCall size={18} />
                        )}
                      </span>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-[#0C1B3A]">
                            {getPaymentTypeLabel(transaction.type)}
                          </h3>

                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${paymentStatusClass(
                              transaction.status,
                            )}`}
                          >
                            {transaction.status}
                          </span>
                        </div>

                        <p className="mt-1 text-xs text-slate-500">
                          {transaction.phoneNumber || assignedNumber} ·{" "}
                          {formatDateTime(transaction.paidAt)}
                        </p>

                        <p className="mt-1 text-xs font-medium text-slate-500">
                          Paid using {getPaymentMethodLabel(transaction)}
                        </p>

                        <p className="mt-1 font-mono text-[11px] text-slate-400">
                          {transaction.reference}
                        </p>
                      </div>
                    </div>

                    <div className="lg:text-right">
                      <p className="text-xs text-slate-500">Amount</p>

                      <p
                        className={`mt-1 text-lg font-bold ${
                          transaction.type === "wallet_topup"
                            ? "text-emerald-700"
                            : "text-[#0C1B3A]"
                        }`}
                      >
                        {transaction.type === "wallet_topup" ? "+" : ""}

                        {formatCurrency(transaction.amount)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="px-6 py-14 text-center">
              <CreditCard size={38} className="mx-auto text-slate-300" />

              <p className="mt-4 text-sm font-semibold text-slate-500">
                No payments recorded.
              </p>
            </div>
          )}
        </section>
      )}

      {activeModule === "transaction-activity" && (
        <section className="rounded-[2rem] border border-[#E7E2D8] bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C89B3C]">
              Wallet Ledger
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
              Transaction Activity
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 border-b border-slate-100 px-6 py-5 md:grid-cols-3">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-sm font-semibold text-emerald-700">
                Available Balance
              </p>

              <p className="mt-2 text-2xl font-bold text-emerald-700">
                {formatCurrency(wallet.balance)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-sm font-semibold text-slate-500">
                Monthly Spend
              </p>

              <p className="mt-2 text-2xl font-bold text-[#0C1B3A]">
                {formatCurrency(wallet.monthlySpend)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-sm font-semibold text-slate-500">
                Low Balance Alert
              </p>

              <p className="mt-2 text-2xl font-bold text-[#0C1B3A]">
                {formatCurrency(wallet.lowBalanceThreshold)}
              </p>
            </div>
          </div>

          {walletTransactions.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {walletTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex flex-col gap-4 px-6 py-4 transition hover:bg-[#FBF8F2] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0C1B3A]/10 text-[#0C1B3A]">
                      <ReceiptText size={17} />
                    </span>

                    <div>
                      <p className="text-sm font-bold text-[#0C1B3A]">
                        {getPaymentTypeLabel(transaction.type)}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {formatDateTime(transaction.paidAt)}
                      </p>

                      <p className="mt-1 text-xs font-medium text-slate-500">
                        {getPaymentMethodLabel(transaction)}
                      </p>

                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        {transaction.reference}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <p
                      className={`text-lg font-bold ${
                        transaction.type === "wallet_topup"
                          ? "text-emerald-700"
                          : "text-[#0C1B3A]"
                      }`}
                    >
                      {transaction.type === "wallet_topup" ? "+" : "-"}

                      {formatCurrency(transaction.amount)}
                    </p>

                    <p className="mt-1 text-xs font-semibold uppercase text-slate-400">
                      {transaction.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-14 text-center">
              <ReceiptText size={38} className="mx-auto text-slate-300" />

              <p className="mt-4 text-sm font-semibold text-slate-500">
                No wallet transactions recorded.
              </p>
            </div>
          )}
        </section>
      )}

      {activeModule === "call-traffic" && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <TrafficCard
            title="Inbound Calls"
            description="Calls received on this business number."
            icon={PhoneIncoming}
            traffic={dashboardData.traffic.inbound}
          />

          <TrafficCard
            title="Outbound Calls"
            description="Calls placed using this business number."
            icon={PhoneOutgoing}
            traffic={dashboardData.traffic.outbound}
          />
        </div>
      )}

      {activeModule === "daily-traffic" && (
        <section className="rounded-[2rem] border border-[#E7E2D8] bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C89B3C]">
              Daily Call Usage
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
              Daily Traffic History
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead className="bg-[#F8F5EF]">
                <tr className="text-left text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                  <th className="px-6 py-4">Date</th>

                  <th className="px-4 py-4">Total Calls</th>

                  <th className="px-4 py-4">Answered</th>

                  <th className="px-4 py-4">Inbound</th>

                  <th className="px-4 py-4">Outbound</th>

                  <th className="px-4 py-4">Talk Time</th>

                  <th className="px-6 py-4 text-right">Cost</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {dashboardData.time_series.length > 0 ? (
                  dashboardData.time_series.map((item) => (
                    <tr
                      key={item.date}
                      className="transition hover:bg-[#FBF8F2]"
                    >
                      <td className="px-6 py-4 text-sm font-semibold text-[#0C1B3A]">
                        {formatDate(item.date)}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {item.total_calls}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {item.answered_calls}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {item.inbound_calls}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {item.outbound_calls}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {formatMinutes(item.total_minutes)}
                      </td>

                      <td className="px-6 py-4 text-right text-sm font-bold text-[#0C1B3A]">
                        {formatCurrency(item.total_cost)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-14 text-center">
                      <div className="flex flex-col items-center">
                        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-400">
                          <Clock3 size={22} />
                        </span>

                        <p className="mt-4 text-sm font-semibold text-[#0C1B3A]">
                          No daily traffic history found.
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Daily call usage will appear here after this number
                          starts handling calls.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeModule === "call-logs" && (
        <section className="rounded-[2rem] border border-[#E7E2D8] bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C89B3C]">
                Calling History
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
                Call Logs
              </h2>
            </div>

            <div className="relative w-full max-w-md">
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, number, direction or status..."
                className={`${formControlClass} pl-11`}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead className="bg-[#F8F5EF]">
                <tr className="text-left text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                  <th className="px-6 py-4">Contact</th>

                  <th className="px-4 py-4">Direction</th>

                  <th className="px-4 py-4">From</th>

                  <th className="px-4 py-4">To</th>

                  <th className="px-4 py-4">Date & Time</th>

                  <th className="px-4 py-4">Duration</th>

                  <th className="px-4 py-4">Status</th>

                  <th className="px-6 py-4 text-right">Amount</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredCallLogs.length > 0 ? (
                  filteredCallLogs.map((call) => (
                    <tr key={call.id} className="transition hover:bg-[#FBF8F2]">
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-3">
                          <span
                            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                              call.direction === "incoming"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-sky-100 text-sky-700"
                            }`}
                          >
                            {call.direction === "incoming" ? (
                              <PhoneIncoming size={17} />
                            ) : (
                              <PhoneOutgoing size={17} />
                            )}
                          </span>

                          <div>
                            <p className="text-sm font-bold text-[#0C1B3A]">
                              {call.contactName}
                            </p>

                            <p className="mt-1 font-mono text-[11px] text-slate-400">
                              {call.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span className="text-sm font-semibold capitalize text-slate-600">
                          {call.direction}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {call.from}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {call.to}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {formatDateTime(call.startedAt)}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {formatDuration(call.durationSeconds)}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${callStatusClass(
                            call.status,
                          )}`}
                        >
                          {call.status}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right text-sm font-bold text-[#0C1B3A]">
                        {formatCurrency(call.amount)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="px-6 py-14 text-center">
                      <div className="flex flex-col items-center">
                        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-400">
                          <PhoneCall size={22} />
                        </span>

                        <p className="mt-4 text-sm font-semibold text-[#0C1B3A]">
                          {search.trim()
                            ? "No call logs found for your search."
                            : "No call logs available yet."}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {search.trim()
                            ? "Try searching with another name, phone number, direction or status."
                            : "Inbound and outbound calls will appear here after calling activity begins."}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {directionChangeModalOpen && assignedTrunk && (
        <ConfirmationModal
          title="Disable Trunk and Change Direction?"
          description={`${assignedTrunk.name} is currently active. Its call service will be disabled before direction editing begins. ${
            assignedTrunkNumberCount > 1
              ? `This trunk is shared by ${assignedTrunkNumberCount} phone numbers, so calling will stop for every linked number.`
              : `Calling will stop temporarily for ${numberProfile.phoneNumber}.`
          }`}
          confirmLabel="Disable & Continue"
          processing={isUpdatingTrunkService}
          onClose={() => {
            if (!isUpdatingTrunkService) {
              setDirectionChangeModalOpen(false);
            }
          }}
          onConfirm={disableTrunkAndStartDirectionEditing}
        />
      )}

      {changeTrunkModalOpen && assignedTrunk && (
        <ConfirmationModal
          title="Change SIP Trunk?"
          description={`${numberProfile.phoneNumber} is currently connected to ${assignedTrunk.name}. The current trunk will be removed, and calling will remain unavailable until another trunk is assigned.`}
          confirmLabel="Continue to Trunk Setup"
          processing={isSettingUpTrunk}
          onClose={() => setChangeTrunkModalOpen(false)}
          onConfirm={() => {
            setChangeTrunkModalOpen(false);
            unassignCurrentTrunk();
          }}
        />
      )}

      {walletModalOpen && (
        <Modal
          title="Add Wallet Balance"
          subtitle="Add money to pay for number rental, renewals and call usage."
          onClose={closeWalletModal}
        >
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-semibold text-emerald-700">
              Current Balance
            </p>

            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {formatCurrency(wallet.balance)}
            </p>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Top-up Amount
            </label>

            <input
              type="number"
              min="100"
              max="100000"
              value={walletAmount}
              onChange={(event) => {
                setWalletAmount(event.target.value);
                setWalletPaymentError("");
              }}
              placeholder="Enter minimum ₹100"
              className={formControlClass}
            />

            <div className="mt-3 flex flex-wrap gap-2">
              {[500, 1000, 2000, 5000].map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => {
                    setWalletAmount(String(amount));

                    setWalletPaymentError("");
                  }}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    Number(walletAmount) === amount
                      ? "border-[#C89B3C] bg-[#C89B3C]/10 text-[#0C1B3A]"
                      : "border-slate-200 bg-white text-slate-600 hover:border-[#C89B3C]/50"
                  }`}
                >
                  {formatCurrency(amount)}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Payment Method
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  id: "upi",
                  label: "UPI",
                  icon: Smartphone,
                },
                {
                  id: "card",
                  label: "Card",
                  icon: CreditCard,
                },
                {
                  id: "net_banking",
                  label: "Net Banking",
                  icon: Landmark,
                },
              ].map((method) => {
                const MethodIcon = method.icon;

                const selected = walletPaymentMethod === method.id;

                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => changeWalletPaymentMethod(method.id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      selected
                        ? "border-[#C89B3C] bg-[#C89B3C]/10"
                        : "border-slate-200 bg-white hover:border-[#C89B3C]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <MethodIcon
                        size={20}
                        className={
                          selected ? "text-[#0C1B3A]" : "text-slate-400"
                        }
                      />

                      {selected && (
                        <span className="grid h-6 w-6 place-items-center rounded-full bg-[#0C1B3A] text-white">
                          <Check size={14} />
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-sm font-bold text-[#0C1B3A]">
                      {method.label}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {walletPaymentMethod === "upi" && (
            <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-[#F8F5EF] p-4">
              <div>
                <p className="text-sm font-bold text-[#0C1B3A]">
                  Select UPI Application
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Choose your preferred UPI app and enter the linked UPI ID.
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {UPI_APPS.map((app) => {
                  const selected = selectedUpiApp === app.id;

                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => {
                        setSelectedUpiApp(app.id);

                        setWalletPaymentError("");
                      }}
                      className={`relative rounded-2xl border bg-white p-4 text-left transition ${
                        selected
                          ? "border-[#C89B3C] ring-2 ring-[#C89B3C]/10"
                          : "border-slate-200 hover:border-[#C89B3C]/50"
                      }`}
                    >
                      {selected && (
                        <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-[#0C1B3A] text-white">
                          <Check size={14} />
                        </span>
                      )}

                      <span
                        className={`grid h-10 w-10 place-items-center rounded-xl text-xs font-black ${
                          selected
                            ? "bg-[#0C1B3A] text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {app.shortLabel.slice(0, 2).toUpperCase()}
                      </span>

                      <p className="mt-3 text-sm font-bold text-[#0C1B3A]">
                        {app.label}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  UPI ID
                </label>

                <div className="relative">
                  <Smartphone
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={upiId}
                    onChange={(event) => {
                      setUpiId(
                        event.target.value.replace(/\s/g, "").toLowerCase(),
                      );

                      setWalletPaymentError("");
                    }}
                    placeholder="example@upi"
                    className={`${formControlClass} pl-11`}
                  />
                </div>
              </div>
            </div>
          )}

          {walletPaymentMethod === "card" && (
            <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-[#F8F5EF] p-4">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0C1B3A]/10 text-[#0C1B3A]">
                  <CreditCard size={18} />
                </span>

                <div>
                  <p className="text-sm font-bold text-[#0C1B3A]">
                    Card Information
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Enter your debit or credit card details.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Cardholder Name
                  </label>

                  <input
                    value={cardForm.holderName}
                    onChange={(event) =>
                      updateCardField("holderName", event.target.value)
                    }
                    placeholder="Name shown on card"
                    autoComplete="cc-name"
                    className={formControlClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Card Number
                  </label>

                  <div className="relative">
                    <CreditCard
                      size={18}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      inputMode="numeric"
                      value={cardForm.cardNumber}
                      onChange={(event) =>
                        updateCardField("cardNumber", event.target.value)
                      }
                      placeholder="1234 5678 9012 3456"
                      autoComplete="cc-number"
                      className={`${formControlClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Expiry Date
                  </label>

                  <input
                    inputMode="numeric"
                    value={cardForm.expiry}
                    onChange={(event) =>
                      updateCardField("expiry", event.target.value)
                    }
                    placeholder="MM/YY"
                    autoComplete="cc-exp"
                    className={formControlClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    CVV
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="password"
                      inputMode="numeric"
                      value={cardForm.cvv}
                      onChange={(event) =>
                        updateCardField("cvv", event.target.value)
                      }
                      placeholder="123"
                      autoComplete="cc-csc"
                      className={`${formControlClass} pl-11`}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-white px-3 py-2 text-xs font-medium leading-5 text-slate-500">
                <ShieldCheck
                  size={15}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />
                Card details are used only for this static payment
                demonstration.
              </div>
            </div>
          )}

          {walletPaymentMethod === "net_banking" && (
            <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-[#F8F5EF] p-4">
              <div>
                <p className="text-sm font-bold text-[#0C1B3A]">
                  Select Your Bank
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Choose a popular bank or select another bank.
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {POPULAR_BANKS.map((bank) => {
                  const selected = selectedBank === bank.id;

                  return (
                    <button
                      key={bank.id}
                      type="button"
                      onClick={() => {
                        setSelectedBank(bank.id);

                        setWalletPaymentError("");
                      }}
                      className={`relative rounded-2xl border bg-white p-4 text-left transition ${
                        selected
                          ? "border-[#C89B3C] ring-2 ring-[#C89B3C]/10"
                          : "border-slate-200 hover:border-[#C89B3C]/50"
                      }`}
                    >
                      {selected && (
                        <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-[#0C1B3A] text-white">
                          <Check size={14} />
                        </span>
                      )}

                      <span
                        className={`grid h-10 w-10 place-items-center rounded-xl ${
                          selected
                            ? "bg-[#0C1B3A] text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <University size={18} />
                      </span>

                      <p className="mt-3 text-sm font-bold text-[#0C1B3A]">
                        {bank.shortLabel}
                      </p>

                      <p className="mt-1 text-[11px] leading-4 text-slate-500">
                        {bank.label}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Other Bank
                </label>

                <select
                  value={
                    POPULAR_BANKS.some((bank) => bank.id === selectedBank)
                      ? ""
                      : selectedBank
                  }
                  onChange={(event) => {
                    setSelectedBank(event.target.value);

                    setWalletPaymentError("");
                  }}
                  className={formControlClass}
                >
                  <option value="">Select another bank</option>

                  {OTHER_BANKS.map((bank) => (
                    <option key={bank.id} value={bank.id}>
                      {bank.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {walletPaymentError && (
            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
              <p className="text-sm font-semibold text-red-700">
                {walletPaymentError}
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck size={15} className="text-emerald-600" />
              Secure simulated payment
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={closeWalletModal}
                disabled={isProcessing}
                className={secondaryButtonClass}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleAddBalance}
                disabled={isProcessing}
                className={primaryButtonClass}
              >
                {isProcessing ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Processing Payment
                  </>
                ) : (
                  <>
                    <WalletCards size={17} />
                    Add{" "}
                    {Number(walletAmount) >= 100
                      ? formatCurrency(walletAmount)
                      : "Balance"}
                  </>
                )}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default TrunkProfileDashboard;
