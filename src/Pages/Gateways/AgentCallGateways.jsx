import { createElement, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Activity,
  AlertTriangle,
  BadgeIndianRupee,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Eye,
  FileText,
  Landmark,
  LockKeyhole,
  Phone,
  PhoneCall,
  Plus,
  Search,
  ShieldCheck,
  Smartphone,
  SquarePen,
  Trash2,
  University,
  Upload,
  WalletCards,
  X,
} from "lucide-react";

import TablePagination from "../../components/TablePagination";

const CUSTOMER_NUMBER_STORAGE_KEY = "customer-phone-number-directory";
const CUSTOMER_TRUNK_STORAGE_KEY = "customer-sip-trunks";
const CUSTOMER_WALLET_STORAGE_KEY = "customer-wallet";
const CUSTOMER_KYC_STORAGE_KEY = "customer-kyc";
const CUSTOMER_TRANSACTION_STORAGE_KEY = "customer-wallet-transactions";

const GST_RATE = 0.18;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_FILE_TYPES = ["application/pdf", "image/jpeg", "image/png"];

const formControlClass =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#C89B3C] focus:ring-4 focus:ring-[#C89B3C]/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0C1B3A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#142D5C] disabled:cursor-not-allowed disabled:opacity-60";

const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60";

const initialWallet = {
  balance: 5000,
  monthlySpend: 942.82,
  lowBalanceThreshold: 1000,
  currency: "INR",
};

const emptyKyc = {
  status: "not_submitted",

  businessCategory: "",
  businessCategoryLabel: "",

  businessType: "",
  businessTypeLabel: "",

  legalBusinessName: "",

  panNumber: "",
  gstNumber: "",
  cinNumber: "",

  aadhaarDigiLockerVerified: false,
  aadhaarDigiLockerReference: "",
  aadhaarDigiLockerVerifiedAt: "",

  verifiedAt: "",

  documents: {
    pan: null,
    gst: null,
    cin: null,
  },
};

const createEmptyKyc = () => ({
  ...emptyKyc,

  documents: {
    pan: null,
    gst: null,
    cin: null,
  },
});

const BUSINESS_CATEGORY_OPTIONS = [
  {
    value: "personal_entity",
    label: "Individual / Proprietorship / HUF",
    description: "Personal and small business entities",
    documentSummary: "PAN and Aadhaar DigiLocker verification",
    subTypes: [
      {
        value: "individual",
        label: "Individual",
      },
      {
        value: "proprietorship",
        label: "Proprietorship",
      },
      {
        value: "huf",
        label: "HUF",
      },
    ],
  },
  {
    value: "registered_business",
    label: "Company / LLP / Partnership",
    description: "Registered commercial business entities",
    documentSummary: "PAN and GST and/or CIN documents",
    subTypes: [
      {
        value: "private_limited",
        label: "Private Limited Company",
      },
      {
        value: "public_limited",
        label: "Public Limited Company",
      },
      {
        value: "llp",
        label: "Limited Liability Partnership",
      },
      {
        value: "partnership",
        label: "Partnership Firm",
      },
    ],
  },
  {
    value: "institution_entity",
    label: "Trust / Society / Government",
    description: "Institutional and government entities",
    documentSummary: "PAN and registration document",
    subTypes: [
      {
        value: "trust",
        label: "Trust",
      },
      {
        value: "society",
        label: "Society",
      },
      {
        value: "government",
        label: "Government Entity",
      },
    ],
  },
];

const PERSONAL_BUSINESS_TYPES = new Set([
  "individual",
  "proprietorship",
  "huf",
]);

const REGISTERED_BUSINESS_TYPES = new Set([
  "private_limited",
  "public_limited",
  "llp",
  "partnership",
]);

const INSTITUTION_BUSINESS_TYPES = new Set(["trust", "society", "government"]);

const availableNumberSeries = [
  {
    id: "hyderabad-040",
    label: "Hyderabad 040 Series",
    city: "Hyderabad",
    state: "Telangana",
    code: "040",

    numbers: [
      {
        id: "hyd-001",
        phoneNumber: "+91 40 4520 1001",
        type: "Standard",
        setupPrice: 499,
        monthlyPrice: 799,
        inboundRate: 1,
        outboundRate: 1.2,
        voiceEnabled: true,
        smsEnabled: false,
        kycRequired: true,
        status: "available",
      },
      {
        id: "hyd-002",
        phoneNumber: "+91 40 4520 1002",
        type: "Standard",
        setupPrice: 499,
        monthlyPrice: 799,
        inboundRate: 1,
        outboundRate: 1.2,
        voiceEnabled: true,
        smsEnabled: false,
        kycRequired: true,
        status: "available",
      },
      {
        id: "hyd-003",
        phoneNumber: "+91 40 4520 1111",
        type: "Premium",
        setupPrice: 1499,
        monthlyPrice: 999,
        inboundRate: 1,
        outboundRate: 1.2,
        voiceEnabled: true,
        smsEnabled: false,
        kycRequired: true,
        status: "available",
      },
    ],
  },
  {
    id: "bengaluru-080",
    label: "Bengaluru 080 Series",
    city: "Bengaluru",
    state: "Karnataka",
    code: "080",

    numbers: [
      {
        id: "blr-001",
        phoneNumber: "+91 80 4567 1001",
        type: "Standard",
        setupPrice: 599,
        monthlyPrice: 899,
        inboundRate: 1,
        outboundRate: 1.25,
        voiceEnabled: true,
        smsEnabled: false,
        kycRequired: true,
        status: "available",
      },
      {
        id: "blr-002",
        phoneNumber: "+91 80 4567 7777",
        type: "Premium",
        setupPrice: 1699,
        monthlyPrice: 1099,
        inboundRate: 1,
        outboundRate: 1.25,
        voiceEnabled: true,
        smsEnabled: false,
        kycRequired: true,
        status: "available",
      },
    ],
  },
  {
    id: "chennai-044",
    label: "Chennai 044 Series",
    city: "Chennai",
    state: "Tamil Nadu",
    code: "044",

    numbers: [
      {
        id: "chn-001",
        phoneNumber: "+91 44 4812 1001",
        type: "Standard",
        setupPrice: 499,
        monthlyPrice: 799,
        inboundRate: 1,
        outboundRate: 1.2,
        voiceEnabled: true,
        smsEnabled: false,
        kycRequired: true,
        status: "available",
      },
      {
        id: "chn-002",
        phoneNumber: "+91 44 4812 8888",
        type: "Premium",
        setupPrice: 1599,
        monthlyPrice: 999,
        inboundRate: 1,
        outboundRate: 1.2,
        voiceEnabled: true,
        smsEnabled: false,
        kycRequired: true,
        status: "available",
      },
    ],
  },
];

const initialCustomerNumbers = [
  {
    id: "customer-number-1",
    numberId: "assigned-hyd-001",
    accountId: "CUS-SOC001",
    customerId: "CUSTOMER-001",

    name: "Shreyas Sales Number",
    phoneNumber: "+91 40 4520 9001",

    country: "India",
    city: "Hyderabad",
    state: "Telangana",
    numberType: "Standard",
    kycRequired: true,

    status: "active",

    assignmentStatus: "assigned",
    linkedResourceType: "trunk",
    trunkId: "trunk-soc-sales",

    setupPrice: 499,
    monthlyPrice: 799,
    inboundRate: 1,
    outboundRate: 1.2,

    voiceEnabled: true,
    smsEnabled: false,

    kyc: {
      ...emptyKyc,
      status: "verified",

      businessCategory: "registered_business",
      businessCategoryLabel: "Company / LLP / Partnership",

      businessType: "private_limited",
      businessTypeLabel: "Private Limited Company",

      legalBusinessName: "Shreyas One City",

      panNumber: "ABCDE1234F",
      gstNumber: "36ABCDE1234F1Z5",
      cinNumber: "U70100TG2020PTC123456",

      verifiedAt: "2026-07-15T10:30:00.000Z",

      documents: {
        pan: {
          name: "shreyas-pan-card.pdf",
          type: "application/pdf",
          size: 245760,
        },
        gst: {
          name: "shreyas-gst-certificate.pdf",
          type: "application/pdf",
          size: 358400,
        },
        cin: {
          name: "shreyas-cin-certificate.pdf",
          type: "application/pdf",
          size: 312400,
        },
      },
    },

    billing: {
      autoRenew: true,
      renewalPaymentMethod: "wallet",
      monthlyRental: 799,
      gstAmount: 143.82,
      renewalAmount: 942.82,
      renewalStatus: "scheduled",
      lastRenewalDate: "2026-07-12T08:30:00.000Z",
      nextRenewalDate: "2026-08-12T08:30:00.000Z",
    },

    paymentHistory: [
      {
        id: "TXN-TOPUP-1003",
        reference: "TXN-TOPUP-1003",
        type: "wallet_topup",
        title: "Wallet Top-up",
        amount: 2000,
        method: "upi",
        status: "paid",
        paidAt: "2026-07-15T09:15:00.000Z",
      },
      {
        id: "TXN-RENEWAL-1002",
        reference: "TXN-RENEWAL-1002",
        type: "monthly_renewal",
        title: "Monthly Number Renewal",
        phoneNumber: "+91 40 4520 9001",
        amount: 942.82,
        method: "wallet",
        status: "paid",
        paidAt: "2026-07-12T08:30:00.000Z",
      },
      {
        id: "TXN-PURCHASE-1001",
        reference: "TXN-PURCHASE-1001",
        type: "number_purchase",
        title: "Number Purchase",
        phoneNumber: "+91 40 4520 9001",
        amount: 1531.64,
        method: "upi",
        status: "paid",
        paidAt: "2026-07-10T10:30:00.000Z",
      },
    ],

    callSummary: {
      totalCalls: 210,
      answeredCalls: 178,
      inboundCalls: 28,
      outboundCalls: 182,
      totalMinutes: 157.2,
      totalCost: 108.24,
    },

    createdAt: "2026-07-10T10:30:00.000Z",
    updatedAt: "2026-07-15T09:15:00.000Z",
  },
];

const initialCustomerTrunks = [
  {
    trunkId: "trunk-soc-sales",
    accountId: "CUS-SOC001",

    name: "Shreyas Sales Trunk",
    description: "Primary SIP trunk for the sales phone number",

    sipDomain: "soc-sales.sip.vobiz.ai",

    status: "active",
    direction: "both",

    authMode: "credentials",

    credentials: [
      {
        username: "soc_sales",
        configured: true,
      },
    ],

    ipAcls: [],

    originationUris: [
      {
        uri: "sip:sales-pbx.example.com",
        priority: 1,
        weight: 100,
      },
    ],

    concurrentCallsLimit: 10,
    cpsLimit: 2,

    transport: "udp",
    secure: false,

    assignedNumberIds: ["customer-number-1"],
    assignedNumbers: ["+91 40 4520 9001"],

    createdAt: "2026-07-10T10:30:00.000Z",
    updatedAt: "2026-07-15T09:15:00.000Z",
  },
];

const createInitialAccountKyc = () => {
  const sourceKyc = initialCustomerNumbers[0]?.kyc;

  if (!sourceKyc) {
    return createEmptyKyc();
  }

  return {
    ...sourceKyc,

    documents: {
      pan: sourceKyc.documents?.pan ? { ...sourceKyc.documents.pan } : null,

      gst: sourceKyc.documents?.gst ? { ...sourceKyc.documents.gst } : null,

      cin: sourceKyc.documents?.cin ? { ...sourceKyc.documents.cin } : null,
    },
  };
};

const paymentMethods = [
  {
    id: "wallet",
    label: "Wallet Balance",
    description: "Pay instantly using your available wallet balance.",
    icon: WalletCards,
  },
  {
    id: "upi",
    label: "UPI",
    description: "Pay using Google Pay, PhonePe, Paytm or another UPI app.",
    icon: Smartphone,
  },
  {
    id: "card",
    label: "Debit / Credit Card",
    description: "Pay using a debit or credit card.",
    icon: CreditCard,
  },
  {
    id: "net_banking",
    label: "Net Banking",
    description: "Pay directly from your bank account.",
    icon: Landmark,
  },
];

const PURCHASE_UPI_APPS = [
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

const PURCHASE_POPULAR_BANKS = [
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

const PURCHASE_OTHER_BANKS = [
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

const PURCHASE_ALL_BANKS = [...PURCHASE_POPULAR_BANKS, ...PURCHASE_OTHER_BANKS];

const emptyPurchaseCardForm = {
  holderName: "",
  cardNumber: "",
  expiry: "",
  cvv: "",
};

const purchaseSteps = [
  {
    id: 1,
    title: "Select Number",
    description: "Choose an available business number",
    icon: PhoneCall,
  },
  {
    id: 2,
    title: "Business KYC",
    description: "Reuse or complete account verification",
    icon: ShieldCheck,
  },
  {
    id: 3,
    title: "Review & Pay",
    description: "Review charges and complete payment",
    icon: CreditCard,
  },
];

const createId = (prefix = "item") => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const formatCurrency = (value = 0) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
};

const formatDate = (value) => {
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

const formatFileSize = (size = 0) => {
  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const getBusinessCategory = (categoryValue) => {
  return (
    BUSINESS_CATEGORY_OPTIONS.find(
      (category) => category.value === categoryValue,
    ) || null
  );
};

const getBusinessTypeLabel = (categoryValue, businessType) => {
  const category = getBusinessCategory(categoryValue);

  return (
    category?.subTypes.find((item) => item.value === businessType)?.label || ""
  );
};

const getFileMetadata = (file) => {
  if (!file) return null;

  return {
    name: file.name,
    type: file.type,
    size: file.size,
    lastModified: file.lastModified,
  };
};

const readLocalStorage = (key, fallbackValue) => {
  try {
    const storedValue = localStorage.getItem(key);

    if (!storedValue) {
      return fallbackValue;
    }

    return JSON.parse(storedValue);
  } catch (error) {
    console.error(`Unable to read ${key}:`, error);

    return fallbackValue;
  }
};

const writeLocalStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Unable to write ${key}:`, error);
  }
};

const ensureLocalStorageValue = (key, fallbackValue) => {
  try {
    const storedValue = localStorage.getItem(key);

    if (!storedValue) {
      writeLocalStorage(key, fallbackValue);
      return;
    }

    const parsedValue = JSON.parse(storedValue);

    if (parsedValue === null) {
      writeLocalStorage(key, fallbackValue);
    }
  } catch (error) {
    console.error(`Unable to validate ${key}:`, error);
    writeLocalStorage(key, fallbackValue);
  }
};

const removeNumberSpecificStorage = (numberId) => {
  if (!numberId) {
    return [];
  }

  try {
    const keysToRemove = [];

    for (let index = 0; index < localStorage.length; index += 1) {
      const storageKey = localStorage.key(index);

      if (
        storageKey &&
        storageKey.startsWith("customer-number-") &&
        storageKey.includes(numberId)
      ) {
        keysToRemove.push(storageKey);
      }
    }

    keysToRemove.forEach((storageKey) => {
      localStorage.removeItem(storageKey);
    });

    console.info("Deleted phone-number localStorage:", {
      numberId,
      removedKeys: keysToRemove,
    });

    return keysToRemove;
  } catch (error) {
    console.error("Unable to delete phone-number localStorage:", error);

    return [];
  }
};

const getStatusClass = (status) => {
  const normalizedStatus = String(status || "").toLowerCase();

  if (normalizedStatus === "active") {
    return "bg-emerald-100 text-emerald-700";
  }

  if (normalizedStatus === "processing") {
    return "bg-amber-100 text-amber-700";
  }

  if (normalizedStatus === "inactive") {
    return "bg-slate-100 text-slate-600";
  }

  if (normalizedStatus === "suspended") {
    return "bg-red-100 text-red-700";
  }

  return "bg-slate-100 text-slate-600";
};

const ErrorText = ({ children }) => {
  if (!children) return null;

  return <p className="mt-2 text-xs font-semibold text-red-600">{children}</p>;
};

const Modal = ({
  title,
  subtitle,
  onClose,
  children,
  maxWidth = "max-w-5xl",
}) => {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`flex max-h-[92vh] w-full ${maxWidth} flex-col overflow-hidden rounded-[2rem] border border-white/20 bg-white shadow-2xl`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#142D5C] px-6 py-5 text-white">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8C76A]">
              Phone Number Purchase
            </p>

            <h2 className="mt-1 text-2xl font-bold">{title}</h2>

            {subtitle && (
              <p className="mt-1 text-sm leading-6 text-slate-300">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white/10 transition hover:bg-white/20"
            aria-label="Close purchase modal"
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>{" "}
      </div>
    </div>
  );
};

const Toast = ({ toast, onClose }) => {
  if (!toast) return null;

  return (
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
          {toast.type === "success" ? (
            <CheckCircle2 size={19} />
          ) : (
            <Activity size={19} />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <p className="font-bold text-[#0C1B3A]">{toast.title}</p>

          <p className="mt-1 text-sm leading-6 text-slate-600">
            {toast.message}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 transition hover:text-slate-700"
          aria-label="Close notification"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
};

const SummaryCard = ({ icon, label, value, helper, iconClassName }) => {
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

const PurchaseStepIndicator = ({ currentStep, accountKycVerified }) => {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {purchaseSteps.map((step) => {
        const StepIcon = step.icon;

        const isKycStep = step.id === 2;

        const kycAlreadyCompleted = isKycStep && accountKycVerified;

        const active = currentStep === step.id && !kycAlreadyCompleted;

        const completed = currentStep > step.id || kycAlreadyCompleted;

        const displayTitle = kycAlreadyCompleted
          ? "Account KYC Verified"
          : step.title;

        const displayDescription = kycAlreadyCompleted
          ? "Reused automatically for every number"
          : step.description;

        return (
          <div
            key={step.id}
            className={`rounded-2xl border p-4 transition ${
              active
                ? "border-[#C89B3C] bg-[#C89B3C]/10"
                : completed
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-slate-200 bg-slate-50"
            }`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${
                  active
                    ? "bg-[#0C1B3A] text-white"
                    : completed
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-slate-500"
                }`}
              >
                {completed ? <Check size={18} /> : <StepIcon size={18} />}
              </span>

              <div>
                <p className="text-sm font-bold text-[#0C1B3A]">
                  {step.id}. {displayTitle}
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {displayDescription}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const DocumentUpload = ({
  label,
  required = false,
  document,
  error,
  onChange,
}) => {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}

        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <label
        className={`flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed p-4 transition ${
          error
            ? "border-red-300 bg-red-50"
            : document
              ? "border-emerald-300 bg-emerald-50"
              : "border-slate-300 bg-white hover:border-[#C89B3C]"
        }`}
      >
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${
            document
              ? "bg-emerald-600 text-white"
              : "bg-[#0C1B3A]/10 text-[#0C1B3A]"
          }`}
        >
          {document ? <CheckCircle2 size={19} /> : <Upload size={19} />}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-[#0C1B3A]">
            {document ? document.name : `Upload ${label}`}
          </span>

          <span className="mt-1 block text-xs text-slate-500">
            {document
              ? `${formatFileSize(document.size)} · Click to replace`
              : "PDF, JPG or PNG · Maximum 5 MB"}
          </span>
        </span>

        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={onChange}
          className="hidden"
        />
      </label>

      <ErrorText>{error}</ErrorText>
    </div>
  );
};

const AgentCallGateways = () => {
  const navigate = useNavigate();

  const [numbers, setNumbers] = useState(() =>
    readLocalStorage(CUSTOMER_NUMBER_STORAGE_KEY, initialCustomerNumbers),
  );

  const [trunks, setTrunks] = useState(() =>
    readLocalStorage(CUSTOMER_TRUNK_STORAGE_KEY, initialCustomerTrunks),
  );

  const getLinkedTrunk = (numberItem) => {
    if (!numberItem?.trunkId) {
      return null;
    }

    return trunks.find((trunk) => trunk.trunkId === numberItem.trunkId) || null;
  };

  const [wallet, setWallet] = useState(() =>
    readLocalStorage(CUSTOMER_WALLET_STORAGE_KEY, initialWallet),
  );

  const [customerKyc, setCustomerKyc] = useState(() =>
    readLocalStorage(CUSTOMER_KYC_STORAGE_KEY, createInitialAccountKyc()),
  );

  const accountKycVerified = customerKyc?.status === "verified";

  const [transactions, setTransactions] = useState(() =>
    readLocalStorage(
      CUSTOMER_TRANSACTION_STORAGE_KEY,
      initialCustomerNumbers[0]?.paymentHistory || [],
    ),
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);

  const [purchaseStep, setPurchaseStep] = useState(1);

  const [selectedSeriesId, setSelectedSeriesId] = useState("");

  const [selectedNumberId, setSelectedNumberId] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("wallet");

  const [autoRenew, setAutoRenew] = useState(true);

  const [selectedPurchaseUpiApp, setSelectedPurchaseUpiApp] = useState("");

  const [purchaseUpiId, setPurchaseUpiId] = useState("");

  const [purchaseCardForm, setPurchaseCardForm] = useState(
    emptyPurchaseCardForm,
  );

  const [selectedPurchaseBank, setSelectedPurchaseBank] = useState("");

  const [purchasePaymentError, setPurchasePaymentError] = useState("");

  const [isProcessing, setIsProcessing] = useState(false);

  const [isSubmittingKyc, setIsSubmittingKyc] = useState(false);

  const [editNameModalOpen, setEditNameModalOpen] = useState(false);

  const [editNameItem, setEditNameItem] = useState(null);

  const [editNumberName, setEditNumberName] = useState("");

  const [editNameError, setEditNameError] = useState("");

  const [isSavingName, setIsSavingName] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [deleteItem, setDeleteItem] = useState(null);

  const [deleting, setDeleting] = useState(false);

  const [kycErrors, setKycErrors] = useState({});

  const [toast, setToast] = useState(null);

  useEffect(() => {
    ensureLocalStorageValue(CUSTOMER_NUMBER_STORAGE_KEY, numbers);
    ensureLocalStorageValue(CUSTOMER_TRUNK_STORAGE_KEY, trunks);
    ensureLocalStorageValue(CUSTOMER_WALLET_STORAGE_KEY, wallet);
    ensureLocalStorageValue(CUSTOMER_KYC_STORAGE_KEY, customerKyc);
    ensureLocalStorageValue(CUSTOMER_TRANSACTION_STORAGE_KEY, transactions);
  }, [customerKyc, numbers, transactions, trunks, wallet]);

  useEffect(() => {
    const syncTrunks = (event) => {
      const updatedTrunks = Array.isArray(event?.detail)
        ? event.detail
        : readLocalStorage(CUSTOMER_TRUNK_STORAGE_KEY, initialCustomerTrunks);

      setTrunks(updatedTrunks);
    };

    window.addEventListener("customer-sip-trunks-updated", syncTrunks);

    window.addEventListener("focus", syncTrunks);

    return () => {
      window.removeEventListener("customer-sip-trunks-updated", syncTrunks);

      window.removeEventListener("focus", syncTrunks);
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;

    const timeout = window.setTimeout(() => {
      setToast(null);
    }, 3500);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [toast]);

  const showToast = (type, title, message) => {
    setToast({
      type,
      title,
      message,
    });
  };

  const purchasedNumberIds = useMemo(() => {
    return new Set(numbers.map((item) => item.numberId).filter(Boolean));
  }, [numbers]);

  const purchasedPhoneNumbers = useMemo(() => {
    return new Set(numbers.map((item) => item.phoneNumber).filter(Boolean));
  }, [numbers]);

  const availableSeries = useMemo(() => {
    return availableNumberSeries
      .map((series) => ({
        ...series,

        numbers: series.numbers.filter((number) => {
          const alreadyPurchasedById = purchasedNumberIds.has(number.id);

          const alreadyPurchasedByPhone = purchasedPhoneNumbers.has(
            number.phoneNumber,
          );

          return (
            number.status === "available" &&
            !alreadyPurchasedById &&
            !alreadyPurchasedByPhone
          );
        }),
      }))
      .filter((series) => series.numbers.length > 0);
  }, [purchasedNumberIds, purchasedPhoneNumbers]);

  const selectedSeries = useMemo(() => {
    return availableSeries.find((series) => series.id === selectedSeriesId);
  }, [availableSeries, selectedSeriesId]);

  const selectedNumber = useMemo(() => {
    return selectedSeries?.numbers.find(
      (number) => number.id === selectedNumberId,
    );
  }, [selectedSeries, selectedNumberId]);

  const shouldSkipKycStep =
    Boolean(selectedNumber) &&
    (selectedNumber.kycRequired === false || accountKycVerified);

  const isNumberAlreadyPurchased = (number) => {
    if (!number) return false;

    return numbers.some(
      (item) =>
        item.numberId === number.id || item.phoneNumber === number.phoneNumber,
    );
  };

  const selectedBusinessCategory = useMemo(() => {
    return getBusinessCategory(customerKyc.businessCategory);
  }, [customerKyc.businessCategory]);

  const availableBusinessTypes = selectedBusinessCategory?.subTypes || [];

  const purchaseSummary = useMemo(() => {
    const setupPrice = Number(selectedNumber?.setupPrice || 0);

    const monthlyPrice = Number(selectedNumber?.monthlyPrice || 0);

    const subtotal = setupPrice + monthlyPrice;

    const gstAmount = subtotal * GST_RATE;

    const totalAmount = subtotal + gstAmount;

    return {
      setupPrice,
      monthlyPrice,
      subtotal,
      gstAmount,
      totalAmount,
    };
  }, [selectedNumber]);

  const filteredNumbers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return numbers.filter((item) => {
      const matchesSearch =
        !normalizedSearch ||
        item.name?.toLowerCase().includes(normalizedSearch) ||
        item.phoneNumber?.toLowerCase().includes(normalizedSearch) ||
        item.city?.toLowerCase().includes(normalizedSearch) ||
        item.state?.toLowerCase().includes(normalizedSearch);

      const matchesStatus = !statusFilter || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [numbers, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredNumbers.length / limit));

  const currentPage = Math.min(Math.max(page, 1), totalPages);

  const paginatedNumbers = useMemo(() => {
    const startIndex = (currentPage - 1) * limit;

    return filteredNumbers.slice(startIndex, startIndex + limit);
  }, [filteredNumbers, currentPage, limit]);

  const summary = useMemo(() => {
    const callReadyNumbers = numbers.filter(
      (item) =>
        item.status === "active" &&
        item.assignmentStatus === "assigned" &&
        Boolean(item.trunkId),
    ).length;

    const pendingNumbers = numbers.filter(
      (item) => item.assignmentStatus !== "assigned" || !item.trunkId,
    ).length;

    const monthlyRental = numbers.reduce(
      (total, item) => total + Number(item.monthlyPrice || 0),
      0,
    );

    return {
      totalNumbers: numbers.length,
      callReadyNumbers,
      pendingNumbers,
      monthlyRental,
    };
  }, [numbers]);

  const updateKycField = (field, value) => {
    setCustomerKyc((previous) => ({
      ...previous,
      [field]: value,

      status:
        previous.status === "verified" ? "not_submitted" : previous.status,

      verifiedAt: previous.status === "verified" ? "" : previous.verifiedAt,
    }));

    setKycErrors((previous) => ({
      ...previous,
      [field]: "",
    }));
  };

  const updateKycDocument = (documentType, file) => {
    if (!file) return;

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      showToast(
        "error",
        "Invalid document type",
        "Upload only a PDF, JPG or PNG document.",
      );

      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      showToast(
        "error",
        "Document is too large",
        "The selected document must not exceed 5 MB.",
      );

      return;
    }

    setCustomerKyc((previous) => ({
      ...previous,

      status:
        previous.status === "verified" ? "not_submitted" : previous.status,

      verifiedAt: previous.status === "verified" ? "" : previous.verifiedAt,

      documents: {
        ...previous.documents,

        [documentType]: getFileMetadata(file),
      },
    }));

    setKycErrors((previous) => ({
      ...previous,

      [`${documentType}Document`]: "",
    }));
  };

  const clearKycForNewCategory = (category) => {
    setCustomerKyc((previous) => ({
      ...previous,

      status: "not_submitted",

      businessCategory: category.value,

      businessCategoryLabel: category.label,

      businessType: "",
      businessTypeLabel: "",

      gstNumber: "",
      cinNumber: "",

      aadhaarDigiLockerVerified: false,

      aadhaarDigiLockerReference: "",

      aadhaarDigiLockerVerifiedAt: "",

      verifiedAt: "",

      documents: {
        pan: previous.documents?.pan || null,

        gst: null,
        cin: null,
      },
    }));

    setKycErrors({});
  };

  const validateKyc = () => {
    const errors = {};

    const {
      businessCategory,
      businessType,
      legalBusinessName,
      panNumber,
      gstNumber,
      cinNumber,
      documents,
      aadhaarDigiLockerVerified,
    } = customerKyc;

    if (!businessCategory) {
      errors.businessCategory = "Select a business category.";
    }

    if (!businessType) {
      errors.businessType = "Select a business type.";
    }

    if (!legalBusinessName.trim()) {
      errors.legalBusinessName = "Enter the legal business name.";
    }

    if (!panNumber.trim()) {
      errors.panNumber = "Enter the PAN number.";
    } else if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/i.test(panNumber.trim())) {
      errors.panNumber = "Enter a valid PAN number.";
    }

    if (!documents?.pan) {
      errors.panDocument = "Upload the PAN document.";
    }

    if (
      PERSONAL_BUSINESS_TYPES.has(businessType) &&
      !aadhaarDigiLockerVerified
    ) {
      errors.aadhaarDigiLockerVerified =
        "Complete Aadhaar DigiLocker verification.";
    }

    if (REGISTERED_BUSINESS_TYPES.has(businessType)) {
      const hasGst = Boolean(gstNumber.trim());

      const hasCin = Boolean(cinNumber.trim());

      if (!hasGst && !hasCin) {
        errors.gstNumber = "Enter either a GST number or CIN.";

        errors.cinNumber = "Enter either a GST number or CIN.";
      }

      if (hasGst) {
        const validGst = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/i;

        if (!validGst.test(gstNumber.trim())) {
          errors.gstNumber = "Enter a valid 15-character GST number.";
        }

        if (!documents?.gst) {
          errors.gstDocument = "Upload the GST certificate.";
        }
      }

      if (hasCin && !documents?.cin) {
        errors.cinDocument = "Upload the CIN certificate.";
      }
    }

    if (INSTITUTION_BUSINESS_TYPES.has(businessType)) {
      if (!cinNumber.trim()) {
        errors.cinNumber = "Enter the registration number.";
      }

      if (!documents?.cin) {
        errors.cinDocument = "Upload the institution registration document.";
      }
    }

    setKycErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const submitCustomerKyc = async () => {
    if (!validateKyc()) {
      showToast(
        "error",
        "Complete required KYC fields",
        "Please review the highlighted fields and submit again.",
      );

      return;
    }

    setIsSubmittingKyc(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const category = getBusinessCategory(customerKyc.businessCategory);

      const verifiedKyc = {
        ...customerKyc,

        status: "verified",

        businessCategoryLabel: category?.label || "",

        businessTypeLabel: getBusinessTypeLabel(
          customerKyc.businessCategory,
          customerKyc.businessType,
        ),

        legalBusinessName: customerKyc.legalBusinessName.trim(),

        panNumber: customerKyc.panNumber.trim().toUpperCase(),

        gstNumber: customerKyc.gstNumber.trim().toUpperCase(),

        cinNumber: customerKyc.cinNumber.trim().toUpperCase(),

        verifiedAt: new Date().toISOString(),
      };

      setCustomerKyc(verifiedKyc);

      writeLocalStorage(CUSTOMER_KYC_STORAGE_KEY, verifiedKyc);

      setKycErrors({});

      showToast(
        "success",
        "KYC verified successfully",
        "Your business verification is complete. You can continue to payment.",
      );
    } catch (error) {
      console.error("KYC submission failed:", error);

      showToast(
        "error",
        "KYC verification failed",
        "The KYC information could not be verified. Please try again.",
      );
    } finally {
      setIsSubmittingKyc(false);
    }
  };

  const simulateDigiLockerVerification = async () => {
    setIsSubmittingKyc(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 800));

      const verifiedAt = new Date().toISOString();

      setCustomerKyc((previous) => ({
        ...previous,

        aadhaarDigiLockerVerified: true,

        aadhaarDigiLockerReference: `DIGILOCKER-${Date.now()}`,

        aadhaarDigiLockerVerifiedAt: verifiedAt,
      }));

      setKycErrors((previous) => ({
        ...previous,

        aadhaarDigiLockerVerified: "",
      }));

      showToast(
        "success",
        "Aadhaar verified",
        "Aadhaar DigiLocker verification was completed successfully.",
      );
    } finally {
      setIsSubmittingKyc(false);
    }
  };

  const changePurchasePaymentMethod = (method) => {
    setPaymentMethod(method);
    setPurchasePaymentError("");

    if (method !== "upi") {
      setSelectedPurchaseUpiApp("");
      setPurchaseUpiId("");
    }

    if (method !== "card") {
      setPurchaseCardForm(emptyPurchaseCardForm);
    }

    if (method !== "net_banking") {
      setSelectedPurchaseBank("");
    }
  };

  const updatePurchaseCardField = (field, value) => {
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

    setPurchaseCardForm((previous) => ({
      ...previous,
      [field]: formattedValue,
    }));

    setPurchasePaymentError("");
  };

  const validatePurchaseCardExpiry = (expiryValue) => {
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

    const currentDate = new Date();

    const currentMonth = currentDate.getMonth() + 1;

    const currentYear = currentDate.getFullYear();

    if (year < currentYear || (year === currentYear && month < currentMonth)) {
      return {
        valid: false,

        message: "The selected card has expired.",
      };
    }

    return {
      valid: true,
      message: "",
    };
  };

  const validatePurchasePayment = () => {
    if (
      paymentMethod === "wallet" &&
      wallet.balance < purchaseSummary.totalAmount
    ) {
      setPurchasePaymentError(
        `Insufficient wallet balance. Add ${formatCurrency(
          purchaseSummary.totalAmount - wallet.balance,
        )} to continue.`,
      );

      return false;
    }

    if (paymentMethod === "upi") {
      if (!selectedPurchaseUpiApp) {
        setPurchasePaymentError("Select a UPI application.");

        return false;
      }

      if (!purchaseUpiId.trim()) {
        setPurchasePaymentError("Enter your UPI ID.");

        return false;
      }

      const validUpiId = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9._-]{2,}$/;

      if (!validUpiId.test(purchaseUpiId.trim())) {
        setPurchasePaymentError("Enter a valid UPI ID, for example name@bank.");

        return false;
      }
    }

    if (paymentMethod === "card") {
      const rawCardNumber = purchaseCardForm.cardNumber.replace(/\s/g, "");

      if (!purchaseCardForm.holderName.trim()) {
        setPurchasePaymentError("Enter the cardholder name.");

        return false;
      }

      if (!/^\d{16}$/.test(rawCardNumber)) {
        setPurchasePaymentError("Enter a valid 16-digit card number.");

        return false;
      }

      const expiryValidation = validatePurchaseCardExpiry(
        purchaseCardForm.expiry,
      );

      if (!expiryValidation.valid) {
        setPurchasePaymentError(expiryValidation.message);

        return false;
      }

      if (!/^\d{3}$/.test(purchaseCardForm.cvv)) {
        setPurchasePaymentError("Enter a valid 3-digit CVV.");

        return false;
      }
    }

    if (paymentMethod === "net_banking" && !selectedPurchaseBank) {
      setPurchasePaymentError("Select your bank.");

      return false;
    }

    setPurchasePaymentError("");

    return true;
  };

  const getPurchasePaymentLabel = () => {
    if (paymentMethod === "wallet") {
      return "Wallet Balance";
    }

    if (paymentMethod === "upi") {
      const selectedApp = PURCHASE_UPI_APPS.find(
        (app) => app.id === selectedPurchaseUpiApp,
      );

      return selectedApp?.label || "UPI";
    }

    if (paymentMethod === "card") {
      const lastFour = purchaseCardForm.cardNumber.replace(/\s/g, "").slice(-4);

      return lastFour ? `Card ending ${lastFour}` : "Debit / Credit Card";
    }

    if (paymentMethod === "net_banking") {
      const selectedBank = PURCHASE_ALL_BANKS.find(
        (bank) => bank.id === selectedPurchaseBank,
      );

      return selectedBank?.label || "Net Banking";
    }

    return "Payment";
  };

  const resetPurchaseForm = () => {
    setPurchaseStep(1);

    setSelectedSeriesId("");
    setSelectedNumberId("");

    setPaymentMethod("wallet");
    setAutoRenew(true);

    setSelectedPurchaseUpiApp("");
    setPurchaseUpiId("");

    setPurchaseCardForm(emptyPurchaseCardForm);

    setSelectedPurchaseBank("");
    setPurchasePaymentError("");

    setKycErrors({});

    setIsProcessing(false);
    setIsSubmittingKyc(false);
  };

  const openPurchaseModal = () => {
    resetPurchaseForm();

    const savedKyc = readLocalStorage(
      CUSTOMER_KYC_STORAGE_KEY,
      createInitialAccountKyc(),
    );

    setCustomerKyc(savedKyc);
    setKycErrors({});
    setPurchaseModalOpen(true);
  };

  const closePurchaseModal = () => {
    if (isProcessing || isSubmittingKyc) {
      return;
    }

    setPurchaseModalOpen(false);
    resetPurchaseForm();

    setCustomerKyc(
      readLocalStorage(CUSTOMER_KYC_STORAGE_KEY, createInitialAccountKyc()),
    );

    setKycErrors({});
  };

  const goToNextStep = () => {
    if (purchaseStep === 1) {
      if (!selectedSeries || !selectedNumber) {
        showToast(
          "error",
          "Select a phone number",
          "Please select an available phone number.",
        );

        return;
      }

      if (isNumberAlreadyPurchased(selectedNumber)) {
        setSelectedNumberId("");

        showToast(
          "error",
          "Number already purchased",
          `${selectedNumber.phoneNumber} is already registered to your account. Please select another available number.`,
        );

        return;
      }

      setPurchaseStep(shouldSkipKycStep ? 3 : 2);

      return;
    }

    if (purchaseStep === 2) {
      if (selectedNumber?.kycRequired && !accountKycVerified) {
        showToast(
          "error",
          "Submit account KYC first",
          "Complete account verification once before purchasing phone numbers.",
        );

        return;
      }

      setPurchaseStep(3);
    }
  };

  const purchaseNumber = async () => {
    if (!selectedSeries || !selectedNumber) {
      showToast(
        "error",
        "Number selection missing",
        "Return to Step 1 and select a phone number.",
      );

      setPurchaseStep(1);
      return;
    }

    if (isNumberAlreadyPurchased(selectedNumber)) {
      showToast(
        "error",
        "Number unavailable",
        `${selectedNumber.phoneNumber} has already been purchased. Please choose another number.`,
      );

      setSelectedNumberId("");
      setPurchaseStep(1);

      return;
    }

    if (selectedNumber.kycRequired && !accountKycVerified) {
      setPurchaseStep(2);

      showToast(
        "error",
        "Account KYC required",
        "Complete account KYC once before purchasing this phone number.",
      );

      return;
    }

    if (!validatePurchasePayment()) {
      showToast(
        "error",
        "Payment details required",
        "Please review the selected payment method and complete the required details.",
      );

      return;
    }

    setIsProcessing(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1400));

      const now = new Date();

      const nextRenewalDate = new Date(now);

      nextRenewalDate.setMonth(nextRenewalDate.getMonth() + 1);

      const newWalletBalance =
        paymentMethod === "wallet"
          ? Number((wallet.balance - purchaseSummary.totalAmount).toFixed(2))
          : wallet.balance;

      const paymentMethodLabel = getPurchasePaymentLabel();

      const purchaseTransaction = {
        id: createId("txn"),

        reference: `NUMBER-PURCHASE-${Date.now()}`,

        type: "number_purchase",
        title: "Number Purchase",

        phoneNumber: selectedNumber.phoneNumber,

        amount: purchaseSummary.totalAmount,

        setupPrice: purchaseSummary.setupPrice,

        monthlyPrice: purchaseSummary.monthlyPrice,

        gstAmount: purchaseSummary.gstAmount,

        method: paymentMethod,
        paymentMethodLabel,

        upiApp: paymentMethod === "upi" ? selectedPurchaseUpiApp : null,

        upiId: paymentMethod === "upi" ? purchaseUpiId.trim() : null,

        bank: paymentMethod === "net_banking" ? selectedPurchaseBank : null,

        cardLastFour:
          paymentMethod === "card"
            ? purchaseCardForm.cardNumber.replace(/\s/g, "").slice(-4)
            : null,

        status: "paid",
        paidAt: now.toISOString(),
      };

      const purchasedNumberId = createId("customer-number");

      const purchasedNumber = {
        id: purchasedNumberId,

        numberId: selectedNumber.id,

        registrationId: `NUMBER-REG-${Date.now()}`,

        accountId: "CUS-SOC001",
        customerId: "CUSTOMER-001",

        name: `${selectedSeries.city} Number ${selectedNumber.phoneNumber
          .replace(/\D/g, "")
          .slice(-4)}`,

        phoneNumber: selectedNumber.phoneNumber,

        country: "India",
        city: selectedSeries.city,
        state: selectedSeries.state,

        numberType: selectedNumber.type,

        kycRequired: Boolean(selectedNumber.kycRequired),

        status: "active",

        assignmentStatus: "unassigned",

        linkedResourceType: null,
        trunkId: null,

        setupPrice: selectedNumber.setupPrice,

        monthlyPrice: selectedNumber.monthlyPrice,

        inboundRate: selectedNumber.inboundRate,

        outboundRate: selectedNumber.outboundRate,

        voiceEnabled: selectedNumber.voiceEnabled,

        smsEnabled: selectedNumber.smsEnabled,

        kycSource: "account",

        accountKycStatus: customerKyc.status,

        accountKycVerifiedAt: customerKyc.verifiedAt || null,

        accountKycReference: customerKyc.verifiedAt
          ? `ACCOUNT-KYC-${new Date(customerKyc.verifiedAt).getTime()}`
          : null,

        kyc: {
          ...customerKyc,

          documents: {
            pan: customerKyc.documents?.pan
              ? {
                  ...customerKyc.documents.pan,
                }
              : null,

            gst: customerKyc.documents?.gst
              ? {
                  ...customerKyc.documents.gst,
                }
              : null,

            cin: customerKyc.documents?.cin
              ? {
                  ...customerKyc.documents.cin,
                }
              : null,
          },
        },

        billing: {
          autoRenew,

          renewalPaymentMethod: autoRenew ? "wallet" : "manual",

          monthlyRental: purchaseSummary.monthlyPrice,

          gstAmount: purchaseSummary.monthlyPrice * GST_RATE,

          renewalAmount:
            purchaseSummary.monthlyPrice +
            purchaseSummary.monthlyPrice * GST_RATE,

          renewalStatus: autoRenew ? "scheduled" : "manual_payment_required",

          lastRenewalDate: null,

          nextRenewalDate: nextRenewalDate.toISOString(),
        },

        paymentHistory: [purchaseTransaction],

        callSummary: {
          totalCalls: 0,
          answeredCalls: 0,

          inboundCalls: 0,
          outboundCalls: 0,

          totalMinutes: 0,
          totalCost: 0,
        },

        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      };

      const updatedNumbers = [purchasedNumber, ...numbers];

      const updatedTransactions = [purchaseTransaction, ...transactions];

      const updatedWallet =
        paymentMethod === "wallet"
          ? {
              ...wallet,

              balance: newWalletBalance,

              monthlySpend: Number(
                (
                  Number(wallet.monthlySpend || 0) + purchaseSummary.totalAmount
                ).toFixed(2),
              ),
            }
          : wallet;

      writeLocalStorage(CUSTOMER_NUMBER_STORAGE_KEY, updatedNumbers);

      writeLocalStorage(CUSTOMER_TRANSACTION_STORAGE_KEY, updatedTransactions);

      writeLocalStorage(CUSTOMER_WALLET_STORAGE_KEY, updatedWallet);

      writeLocalStorage(
        `customer-number-profile-${purchasedNumber.id}`,
        purchasedNumber,
      );

      setNumbers(updatedNumbers);
      setTransactions(updatedTransactions);
      setWallet(updatedWallet);

      setPurchaseModalOpen(false);
      resetPurchaseForm();

      navigate(`/dashboard/gateway/agentcall/${purchasedNumber.id}/profile`, {
        state: {
          number: purchasedNumber,

          purchaseSuccess: true,
          setupRequired: true,
        },
      });
    } catch (error) {
      console.error("Number purchase failed:", error);

      showToast(
        "error",
        "Purchase failed",
        "The number could not be purchased. Your wallet was not charged.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const openEditNameModal = (selectedItem) => {
    if (!selectedItem) {
      return;
    }

    setEditNameItem(selectedItem);

    setEditNumberName(selectedItem.name || "");

    setEditNameError("");

    setEditNameModalOpen(true);
  };

  const closeEditNameModal = () => {
    if (isSavingName) {
      return;
    }

    setEditNameModalOpen(false);

    setEditNameItem(null);

    setEditNumberName("");

    setEditNameError("");
  };

  const saveNumberName = async () => {
    if (!editNameItem) {
      return;
    }

    const normalizedName = editNumberName.replace(/\s+/g, " ").trim();

    if (!normalizedName) {
      setEditNameError("Enter a display name for this phone number.");
      return;
    }

    if (normalizedName.length < 3) {
      setEditNameError(
        "The phone number name must contain at least 3 characters.",
      );

      return;
    }

    if (normalizedName.length > 60) {
      setEditNameError("The phone number name must not exceed 60 characters.");

      return;
    }

    if (normalizedName === editNameItem.name) {
      closeEditNameModal();

      showToast(
        "info",
        "No changes detected",
        "The phone number name is already up to date.",
      );

      return;
    }

    try {
      setIsSavingName(true);

      /*
      PRODUCTION API CALL:

      const response = await updateCustomerPhoneNumber(
        editNameItem.id,
        {
          name: normalizedName,
        },
      );

      const updatedNumber = response.data?.number;
    */

      // Remove after connecting the real API.
      await new Promise((resolve) => setTimeout(resolve, 500));

      const updatedAt = new Date().toISOString();

      const updatedNumber = {
        ...editNameItem,

        name: normalizedName,

        updatedAt,
      };

      const updatedNumbers = numbers.map((item) =>
        item.id === updatedNumber.id ? updatedNumber : item,
      );

      setNumbers(updatedNumbers);

      writeLocalStorage(CUSTOMER_NUMBER_STORAGE_KEY, updatedNumbers);

      /*
      Update the individual number profile as well.

      This ensures the new name is also shown after clicking View.
    */
      writeLocalStorage(
        `customer-number-profile-${updatedNumber.id}`,
        updatedNumber,
      );

      setEditNameModalOpen(false);

      setEditNameItem(null);

      setEditNumberName("");

      setEditNameError("");

      showToast(
        "success",
        "Phone number name updated",
        `${updatedNumber.phoneNumber} is now displayed as "${updatedNumber.name}".`,
      );
    } catch (error) {
      console.error("Unable to update phone number name:", error);

      showToast(
        "error",
        "Name update failed",
        "The phone number name could not be updated. Please try again.",
      );
    } finally {
      setIsSavingName(false);
    }
  };

  const toggleNumberStatus = (selectedItem) => {
    const nextStatus =
      selectedItem.status === "active" ? "suspended" : "active";

    const updatedNumber = {
      ...selectedItem,

      status: nextStatus,

      updatedAt: new Date().toISOString(),
    };

    const updatedNumbers = numbers.map((item) =>
      item.id === selectedItem.id ? updatedNumber : item,
    );

    setNumbers(updatedNumbers);

    writeLocalStorage(CUSTOMER_NUMBER_STORAGE_KEY, updatedNumbers);

    writeLocalStorage(
      `customer-number-profile-${selectedItem.id}`,
      updatedNumber,
    );

    showToast(
      "success",

      nextStatus === "active" ? "Number resumed" : "Number suspended",

      `${selectedItem.phoneNumber} subscription is now ${nextStatus}.`,
    );
  };

  const openDeleteModal = (selectedItem) => {
    setDeleteItem(selectedItem);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;

    setDeleteModalOpen(false);
    setDeleteItem(null);
  };

  const confirmReleaseNumber = async () => {
    if (!deleteItem) return;

    try {
      setDeleting(true);

      await new Promise((resolve) => setTimeout(resolve, 900));

      const releasedAt = new Date().toISOString();

      const releasedPhoneNumber = deleteItem.phoneNumber;

      const releasedNumberId = deleteItem.id;

      const updatedNumbers = numbers.filter(
        (item) => item.id !== releasedNumberId,
      );

      const updatedTrunks = trunks.map((trunk) => {
        const updatedNumberIds = (trunk.assignedNumberIds || []).filter(
          (numberId) => numberId !== releasedNumberId,
        );

        const updatedPhoneNumbers = (trunk.assignedNumbers || []).filter(
          (phoneNumber) => phoneNumber !== releasedPhoneNumber,
        );

        const assignmentChanged =
          updatedNumberIds.length !== (trunk.assignedNumberIds || []).length ||
          updatedPhoneNumbers.length !== (trunk.assignedNumbers || []).length;

        return {
          ...trunk,

          assignedNumberIds: updatedNumberIds,

          assignedNumbers: updatedPhoneNumbers,

          updatedAt: assignmentChanged ? releasedAt : trunk.updatedAt,
        };
      });

      const releaseTransaction = {
        id: createId("txn"),

        reference: `NUMBER-RELEASE-${Date.now()}`,

        type: "number_release",

        title: "Phone Number Released",

        phoneNumber: releasedPhoneNumber,
        numberId: releasedNumberId,

        amount: 0,
        method: "account",

        paymentMethodLabel: "Account",

        status: "completed",
        paidAt: releasedAt,
      };

      const updatedTransactions = [releaseTransaction, ...transactions];

      setNumbers(updatedNumbers);
      setTrunks(updatedTrunks);

      setTransactions(updatedTransactions);

      const nextTotalPages = Math.max(
        1,

        Math.ceil(updatedNumbers.length / limit),
      );

      setPage((previousPage) =>
        Math.min(
          Math.max(previousPage, 1),

          nextTotalPages,
        ),
      );

      writeLocalStorage(CUSTOMER_NUMBER_STORAGE_KEY, updatedNumbers);

      writeLocalStorage(CUSTOMER_TRUNK_STORAGE_KEY, updatedTrunks);

      writeLocalStorage(CUSTOMER_TRANSACTION_STORAGE_KEY, updatedTransactions);

      const removedStorageKeys = removeNumberSpecificStorage(releasedNumberId);

      console.info("Phone number release completed:", {
        releasedNumberId,
        releasedPhoneNumber,
        removedStorageKeys,
      });

      setDeleteModalOpen(false);
      setDeleteItem(null);

      showToast(
        "success",

        "Phone number released",

        `${releasedPhoneNumber} was removed from the account. Historical transactions were preserved.`,
      );
    } catch (error) {
      console.error("Release phone number failed:", error);

      showToast(
        "error",

        "Release failed",

        "The phone number could not be released. Please try again.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const openNumberProfile = (selectedItem) => {
    writeLocalStorage(
      `customer-number-profile-${selectedItem.id}`,
      selectedItem,
    );

    navigate(`/dashboard/gateway/agentcall/${selectedItem.id}/profile`, {
      state: {
        number: selectedItem,
      },
    });
  };

  const pagination = {
    page: currentPage,
    limit,

    totalItems: filteredNumbers.length,

    totalPages,

    hasPrevPage: currentPage > 1,

    hasNextPage: currentPage < totalPages,
  };

  return (
    <div className="space-y-6">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#0C1B3A] p-6 text-white shadow-xl sm:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#E8C76A]">
              <span>Customer Portal</span>

              <ChevronRight size={14} className="text-white/40" />

              <span>Phone Numbers</span>
            </div>

            <div className="mt-4 flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-[#E8C76A]">
                <PhoneCall size={23} />
              </span>

              <div>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Business Phone Numbers
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                  Purchase and manage customer phone numbers, business KYC,
                  billing and call services.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white">
              <WalletCards size={18} />
              Wallet: {formatCurrency(wallet.balance)}
            </div>

            <button
              type="button"
              onClick={openPurchaseModal}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#C89B3C] px-5 py-3 text-sm font-bold text-[#071126] shadow-lg transition hover:bg-[#D9AD50]"
            >
              <Plus size={18} />
              Purchase Number
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <SummaryCard
          icon={Phone}
          label="Total Numbers"
          value={summary.totalNumbers}
          helper="Numbers linked to your account"
          iconClassName="bg-[#0C1B3A]/10 text-[#0C1B3A]"
        />

        <SummaryCard
          icon={Activity}
          label="Call Ready"
          value={summary.callReadyNumbers}
          helper="Active numbers assigned to a SIP trunk"
          iconClassName="bg-emerald-100 text-emerald-700"
        />

        <SummaryCard
          icon={Clock3}
          label="Pending Setup"
          value={summary.pendingNumbers}
          helper="Purchased numbers not yet assigned to a SIP trunk"
          iconClassName="bg-amber-100 text-amber-700"
        />

        <SummaryCard
          icon={BadgeIndianRupee}
          label="Monthly Rental"
          value={formatCurrency(summary.monthlyRental)}
          helper="Excluding usage charges and GST"
          iconClassName="bg-violet-100 text-violet-700"
        />

        <SummaryCard
          icon={ShieldCheck}
          label="KYC Status"
          value={customerKyc.status === "verified" ? "Verified" : "Required"}
          helper={
            customerKyc.legalBusinessName || "Complete business verification"
          }
          iconClassName={
            customerKyc.status === "verified"
              ? "bg-emerald-100 text-emerald-700"
              : "bg-amber-100 text-amber-700"
          }
        />
      </section>

      <section className="rounded-[2rem] border border-[#E7E2D8] bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C89B3C]">
              Number Directory
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#0C1B3A]">
              My Phone Numbers
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              View pricing, KYC status, activation and billing information.
            </p>
          </div>

          <button
            type="button"
            onClick={openPurchaseModal}
            className={primaryButtonClass}
          >
            <Plus size={17} />
            Purchase Number
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 border-b border-slate-100 px-5 py-5 sm:px-6 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);

                setPage(1);
              }}
              placeholder="Search name, phone number, city or state..."
              className={`${formControlClass} pl-11`}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);

              setPage(1);
            }}
            className={formControlClass}
          >
            <option value="">All Statuses</option>

            <option value="active">Active</option>

            <option value="suspended">Suspended</option>
          </select>
        </div>

        <div className="overflow-x-auto px-5 pb-2 sm:px-6">
          <table className="w-full min-w-[1240px] table-fixed text-left">
            {" "}
            <thead>
              <tr className="bg-[#F8F5EF] text-sm text-slate-500">
                <th className="rounded-l-2xl px-4 py-4 font-semibold">
                  Number
                </th>

                <th className="px-4 py-4 font-semibold">Location</th>

                <th className="px-4 py-4 font-semibold">Status</th>

                <th className="px-4 py-4 font-semibold">Account KYC</th>

                <th className="px-4 py-4 font-semibold">Monthly Amount</th>

                <th className="px-4 py-4 font-semibold">Call Rates</th>

                <th className="px-4 py-4 font-semibold">Renewal</th>

                <th className="rounded-r-2xl px-4 py-4 font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedNumbers.length > 0 ? (
                paginatedNumbers.map((item) => {
                  const linkedTrunk = getLinkedTrunk(item);

                  const trunkAssigned =
                    item.assignmentStatus === "assigned" &&
                    Boolean(linkedTrunk);

                  const trunkActive =
                    trunkAssigned && linkedTrunk.status === "active";

                  return (
                    <tr
                      key={item.id}
                      className="align-middle transition hover:bg-[#FBF8F2]"
                    >
                      <td className="overflow-hidden px-4 py-4">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900">
                            {item.phoneNumber}
                          </p>

                          <p
                            className="mt-1 truncate text-sm font-medium text-slate-600"
                            title={item.name || "Business Phone Number"}
                          >
                            {item.name || "Business Phone Number"}
                          </p>

                          <p
                            className="mt-1 w-full truncate font-mono text-[11px] text-slate-400"
                            title={
                              linkedTrunk?.sipDomain || "SIP setup required"
                            }
                          >
                            {linkedTrunk?.sipDomain || "SIP setup required"}
                          </p>
                        </div>
                      </td>

                      {/* Location */}
                      <td className="px-4 py-4 text-sm text-slate-600">
                        <div className="font-semibold text-slate-800">
                          {item.city || "—"}
                        </div>

                        <div className="mt-1 text-xs text-slate-500">
                          {[item.state, item.country]
                            .filter(Boolean)
                            .join(", ") || "—"}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-4">
                        <div className="flex max-w-[190px] flex-wrap gap-2">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${getStatusClass(
                              item.status,
                            )}`}
                          >
                            Number {item.status}
                          </span>

                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${
                              !trunkAssigned
                                ? "bg-amber-100 text-amber-700"
                                : trunkActive
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {!trunkAssigned
                              ? "SIP Setup Required"
                              : trunkActive
                                ? "Trunk Active"
                                : "Trunk Inactive"}
                          </span>
                        </div>
                      </td>

                      {/* KYC */}
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            accountKycVerified
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {accountKycVerified && <CheckCircle2 size={13} />}

                          {accountKycVerified
                            ? "Account Verified"
                            : "KYC Required"}
                        </span>
                      </td>

                      {/* Monthly Amount */}
                      <td className="px-4 py-4 text-sm text-slate-600">
                        <div className="font-bold text-slate-900">
                          {formatCurrency(item.monthlyPrice)}
                        </div>

                        <div className="mt-1 text-xs text-slate-500">
                          Setup: {formatCurrency(item.setupPrice)}
                        </div>
                      </td>

                      {/* Call Rates */}
                      <td className="px-4 py-4 text-sm text-slate-600">
                        <div className="font-semibold text-slate-800">
                          In: {formatCurrency(item.inboundRate)}/min
                        </div>

                        <div className="mt-1 text-xs font-semibold text-slate-500">
                          Out: {formatCurrency(item.outboundRate)}/min
                        </div>
                      </td>

                      {/* Renewal */}
                      <td className="px-4 py-4 text-sm text-slate-600">
                        <div className="max-w-[170px] font-semibold text-slate-800">
                          {formatDate(item.billing?.nextRenewalDate)}
                        </div>

                        <div className="mt-1 text-xs text-slate-500">
                          {item.billing?.autoRenew
                            ? "Wallet auto debit"
                            : "Manual renewal"}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-4">
                        <div className="flex max-w-[230px] flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => openNumberProfile(item)}
                            className="inline-flex items-center gap-2 rounded-xl bg-sky-100 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-200"
                          >
                            <Eye size={14} />
                            View
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditNameModal(item)}
                            className="inline-flex items-center gap-2 rounded-xl bg-violet-100 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-200"
                          >
                            <SquarePen size={14} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleNumberStatus(item)}
                            className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                              item.status === "active"
                                ? "bg-amber-100 text-amber-700 hover:bg-amber-200"
                                : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                            }`}
                          >
                            <Activity size={14} />

                            {item.status === "active" ? "Suspend" : "Resume"}
                          </button>

                          <button
                            type="button"
                            onClick={() => openDeleteModal(item)}
                            className="inline-flex items-center gap-2 rounded-xl bg-red-100 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-200"
                          >
                            <Trash2 size={14} />
                            Release
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan="8"
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    No phone numbers found for the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-2 border-t border-slate-100 px-5 py-4 sm:px-6">
          <TablePagination
            pagination={pagination}
            onPageChange={(nextPage) => {
              const normalizedPage = Number(nextPage) || 1;

              setPage(Math.min(Math.max(normalizedPage, 1), totalPages));
            }}
            onLimitChange={(nextLimit) => {
              const normalizedLimit = Number(nextLimit) || 10;

              setLimit(normalizedLimit);
              setPage(1);
            }}
          />
        </div>
      </section>

      {purchaseModalOpen && (
        <Modal
          title="Purchase Business Number"
          subtitle={
            accountKycVerified
              ? "Select a phone number and complete payment. Your verified account KYC will be reused automatically."
              : "Choose a phone number, complete account KYC once, then review and pay."
          }
          onClose={closePurchaseModal}
        >
          <PurchaseStepIndicator
            currentStep={purchaseStep}
            accountKycVerified={accountKycVerified}
          />

          {purchaseStep === 1 && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Number Series
                    <span className="ml-1 text-red-500">*</span>
                  </label>

                  <select
                    value={selectedSeriesId}
                    onChange={(event) => {
                      setSelectedSeriesId(event.target.value);

                      setSelectedNumberId("");
                    }}
                    disabled={availableSeries.length === 0}
                    className={formControlClass}
                  >
                    <option value="">
                      {availableSeries.length === 0
                        ? "No phone numbers available"
                        : "Select available series"}
                    </option>

                    {availableSeries.map((series) => (
                      <option key={series.id} value={series.id}>
                        {series.label} ({series.numbers.length} available)
                      </option>
                    ))}
                  </select>

                  {availableSeries.length === 0 && (
                    <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
                      <p className="text-sm font-semibold text-amber-800">
                        All available phone numbers have already been purchased.
                      </p>

                      <p className="mt-1 text-xs leading-5 text-amber-700">
                        Add additional numbers to the number catalog before
                        making another purchase.
                      </p>
                    </div>
                  )}
                </div>

                {selectedSeries && (
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Available Phone Number
                      <span className="ml-1 text-red-500">*</span>
                    </label>

                    <div className="space-y-3">
                      {selectedSeries.numbers.map((number) => {
                        const selected = selectedNumberId === number.id;

                        return (
                          <button
                            key={number.id}
                            type="button"
                            onClick={() => setSelectedNumberId(number.id)}
                            className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition ${
                              selected
                                ? "border-[#C89B3C] bg-[#C89B3C]/10"
                                : "border-slate-200 bg-white hover:border-[#C89B3C]/50"
                            }`}
                          >
                            <div>
                              <p className="font-bold text-[#0C1B3A]">
                                {number.phoneNumber}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                {number.type} · Voice Enabled
                              </p>
                            </div>

                            <div className="text-right">
                              <p className="text-sm font-bold text-[#0C1B3A]">
                                {formatCurrency(number.monthlyPrice)}
                                /month
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                Setup {formatCurrency(number.setupPrice)}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-[2rem] border border-[#E7E2D8] bg-[#F8F5EF] p-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C89B3C]">
                  Number Summary
                </p>

                {selectedNumber ? (
                  <>
                    <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#0C1B3A] text-white">
                        <PhoneCall size={21} />
                      </span>

                      <h3 className="mt-4 text-xl font-bold text-[#0C1B3A]">
                        {selectedNumber.phoneNumber}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {selectedSeries.city}, {selectedSeries.state}
                      </p>
                    </div>

                    <div className="mt-4 space-y-3 rounded-2xl bg-white p-5">
                      {[
                        ["Number Type", selectedNumber.type],
                        [
                          "Setup Price",
                          formatCurrency(selectedNumber.setupPrice),
                        ],
                        [
                          "Monthly Rental",
                          formatCurrency(selectedNumber.monthlyPrice),
                        ],
                        [
                          "Inbound Rate",
                          `${formatCurrency(selectedNumber.inboundRate)}/min`,
                        ],
                        [
                          "Outbound Rate",
                          `${formatCurrency(selectedNumber.outboundRate)}/min`,
                        ],
                        [
                          "KYC Required",
                          selectedNumber.kycRequired ? "Yes" : "No",
                        ],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="flex items-center justify-between gap-4"
                        >
                          <span className="text-sm font-medium text-slate-500">
                            {label}
                          </span>

                          <span className="text-right text-sm font-bold text-[#0C1B3A]">
                            {value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                    <PhoneCall size={34} className="mx-auto text-slate-300" />

                    <p className="mt-4 text-sm font-semibold text-slate-500">
                      Select a number to view pricing.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {purchaseStep === 2 && (
            <div className="mt-6 space-y-6">
              {!selectedNumber?.kycRequired ? (
                <div className="rounded-[2rem] border border-sky-200 bg-sky-50 p-6">
                  <div className="flex items-start gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sky-600 text-white">
                      <ShieldCheck size={22} />
                    </span>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">
                        Verification Status
                      </p>

                      <h3 className="mt-1 text-xl font-bold text-[#0C1B3A]">
                        KYC Not Required
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        This number can be purchased without additional business
                        verification. Continue to review and payment.
                      </p>
                    </div>
                  </div>
                </div>
              ) : customerKyc.status === "verified" ? (
                <>
                  <div className="rounded-[2rem] border border-emerald-200 bg-emerald-50 p-5">
                    <div className="flex items-start gap-4">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-600 text-white">
                        <ShieldCheck size={22} />
                      </span>

                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                          Business Verification
                        </p>

                        <h3 className="mt-1 text-xl font-bold text-[#0C1B3A]">
                          KYC Verified
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          Your business is verified and eligible to purchase
                          this number.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {[
                      [
                        "Legal Business Name",
                        customerKyc.legalBusinessName,
                        Building2,
                      ],
                      [
                        "Business Category",
                        customerKyc.businessCategoryLabel,
                        Landmark,
                      ],
                      [
                        "Business Type",
                        customerKyc.businessTypeLabel,
                        Landmark,
                      ],
                      ["PAN Number", customerKyc.panNumber, FileText],
                      [
                        "GST Number",
                        customerKyc.gstNumber || "Not applicable",
                        FileText,
                      ],
                      [
                        "CIN / Registration Number",
                        customerKyc.cinNumber || "Not applicable",
                        FileText,
                      ],
                      [
                        "Verified On",
                        formatDate(customerKyc.verifiedAt),
                        CheckCircle2,
                      ],
                    ].map(([label, value, icon]) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-slate-200 bg-white p-4"
                      >
                        <div className="flex items-start gap-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0C1B3A]/10 text-[#0C1B3A]">
                            {createElement(icon, {
                              size: 18,
                            })}
                          </span>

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
                </>
              ) : (
                <>
                  <div className="rounded-[2rem] border border-amber-200 bg-amber-50 p-5">
                    <div className="flex items-start gap-4">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amber-500 text-white">
                        <ShieldCheck size={22} />
                      </span>

                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                          KYC Required
                        </p>

                        <h3 className="mt-1 text-xl font-bold text-[#0C1B3A]">
                          Enter Business Verification Details
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          Choose your business category and provide the required
                          information.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-3 block text-sm font-semibold text-slate-700">
                      Business Category
                      <span className="ml-1 text-red-500">*</span>
                    </label>

                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                      {BUSINESS_CATEGORY_OPTIONS.map((category) => {
                        const selected =
                          customerKyc.businessCategory === category.value;

                        return (
                          <button
                            key={category.value}
                            type="button"
                            onClick={() => clearKycForNewCategory(category)}
                            className={`rounded-2xl border p-4 text-left transition ${
                              selected
                                ? "border-[#C89B3C] bg-[#C89B3C]/10"
                                : "border-slate-200 bg-white hover:border-[#C89B3C]/50"
                            }`}
                          >
                            <span
                              className={`grid h-10 w-10 place-items-center rounded-xl ${
                                selected
                                  ? "bg-[#0C1B3A] text-white"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              <Building2 size={18} />
                            </span>

                            <p className="mt-3 text-sm font-bold text-[#0C1B3A]">
                              {category.label}
                            </p>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                              {category.description}
                            </p>

                            <p className="mt-2 text-xs font-semibold text-[#C89B3C]">
                              {category.documentSummary}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    <ErrorText>{kycErrors.businessCategory}</ErrorText>
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Business Type
                        <span className="ml-1 text-red-500">*</span>
                      </label>

                      <select
                        value={customerKyc.businessType}
                        disabled={!customerKyc.businessCategory}
                        onChange={(event) => {
                          const value = event.target.value;

                          updateKycField("businessType", value);

                          updateKycField(
                            "businessTypeLabel",

                            getBusinessTypeLabel(
                              customerKyc.businessCategory,

                              value,
                            ),
                          );
                        }}
                        className={formControlClass}
                      >
                        <option value="">
                          {customerKyc.businessCategory
                            ? "Select business type"
                            : "Select business category first"}
                        </option>

                        {availableBusinessTypes.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>

                      <ErrorText>{kycErrors.businessType}</ErrorText>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Legal Business Name
                        <span className="ml-1 text-red-500">*</span>
                      </label>

                      <input
                        value={customerKyc.legalBusinessName}
                        onChange={(event) =>
                          updateKycField(
                            "legalBusinessName",

                            event.target.value,
                          )
                        }
                        placeholder="Enter legal business name"
                        className={formControlClass}
                      />

                      <ErrorText>{kycErrors.legalBusinessName}</ErrorText>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        PAN Number
                        <span className="ml-1 text-red-500">*</span>
                      </label>

                      <input
                        value={customerKyc.panNumber}
                        maxLength={10}
                        onChange={(event) =>
                          updateKycField(
                            "panNumber",

                            event.target.value
                              .toUpperCase()
                              .replace(/[^A-Z0-9]/g, ""),
                          )
                        }
                        placeholder="ABCDE1234F"
                        className={formControlClass}
                      />

                      <ErrorText>{kycErrors.panNumber}</ErrorText>
                    </div>

                    <DocumentUpload
                      label="PAN Document"
                      required
                      document={customerKyc.documents?.pan}
                      error={kycErrors.panDocument}
                      onChange={(event) =>
                        updateKycDocument(
                          "pan",

                          event.target.files?.[0],
                        )
                      }
                    />
                  </div>

                  {REGISTERED_BUSINESS_TYPES.has(customerKyc.businessType) && (
                    <div className="rounded-[2rem] border border-slate-200 bg-[#F8F5EF] p-5">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C89B3C]">
                          Registered Business Documents
                        </p>

                        <h3 className="mt-1 text-lg font-bold text-[#0C1B3A]">
                          GST and/or CIN Information
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          Enter at least one valid GST or CIN number with its
                          document.
                        </p>
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-semibold text-slate-700">
                            GST Number
                          </label>

                          <input
                            value={customerKyc.gstNumber}
                            maxLength={15}
                            onChange={(event) =>
                              updateKycField(
                                "gstNumber",

                                event.target.value
                                  .toUpperCase()
                                  .replace(/[^A-Z0-9]/g, ""),
                              )
                            }
                            placeholder="36ABCDE1234F1Z5"
                            className={formControlClass}
                          />

                          <ErrorText>{kycErrors.gstNumber}</ErrorText>
                        </div>

                        <DocumentUpload
                          label="GST Certificate"
                          document={customerKyc.documents?.gst}
                          error={kycErrors.gstDocument}
                          onChange={(event) =>
                            updateKycDocument(
                              "gst",

                              event.target.files?.[0],
                            )
                          }
                        />

                        <div>
                          <label className="mb-2 block text-sm font-semibold text-slate-700">
                            CIN Number
                          </label>

                          <input
                            value={customerKyc.cinNumber}
                            onChange={(event) =>
                              updateKycField(
                                "cinNumber",

                                event.target.value
                                  .toUpperCase()
                                  .replace(/[^A-Z0-9]/g, ""),
                              )
                            }
                            placeholder="U70100TG2020PTC123456"
                            className={formControlClass}
                          />

                          <ErrorText>{kycErrors.cinNumber}</ErrorText>
                        </div>

                        <DocumentUpload
                          label="CIN Certificate"
                          document={customerKyc.documents?.cin}
                          error={kycErrors.cinDocument}
                          onChange={(event) =>
                            updateKycDocument(
                              "cin",

                              event.target.files?.[0],
                            )
                          }
                        />
                      </div>
                    </div>
                  )}

                  {PERSONAL_BUSINESS_TYPES.has(customerKyc.businessType) && (
                    <div>
                      <button
                        type="button"
                        onClick={simulateDigiLockerVerification}
                        disabled={isSubmittingKyc}
                        className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition ${
                          customerKyc.aadhaarDigiLockerVerified
                            ? "border-emerald-200 bg-emerald-50"
                            : "border-slate-200 bg-white hover:border-[#C89B3C]/50"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${
                              customerKyc.aadhaarDigiLockerVerified
                                ? "bg-emerald-600 text-white"
                                : "bg-[#0C1B3A]/10 text-[#0C1B3A]"
                            }`}
                          >
                            <ShieldCheck size={19} />
                          </span>

                          <div>
                            <p className="text-sm font-bold text-[#0C1B3A]">
                              Aadhaar DigiLocker Verification
                            </p>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                              {customerKyc.aadhaarDigiLockerVerified
                                ? "Aadhaar verification completed successfully."
                                : "Click to complete Aadhaar verification."}
                            </p>

                            {customerKyc.aadhaarDigiLockerReference && (
                              <p className="mt-1 font-mono text-[11px] text-emerald-700">
                                {customerKyc.aadhaarDigiLockerReference}
                              </p>
                            )}
                          </div>
                        </div>

                        {customerKyc.aadhaarDigiLockerVerified && (
                          <CheckCircle2
                            size={21}
                            className="shrink-0 text-emerald-600"
                          />
                        )}
                      </button>

                      <ErrorText>
                        {kycErrors.aadhaarDigiLockerVerified}
                      </ErrorText>
                    </div>
                  )}

                  {INSTITUTION_BUSINESS_TYPES.has(customerKyc.businessType) && (
                    <div className="rounded-[2rem] border border-slate-200 bg-[#F8F5EF] p-5">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C89B3C]">
                          Institution Details
                        </p>

                        <h3 className="mt-1 text-lg font-bold text-[#0C1B3A]">
                          Registration Information
                        </h3>
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Registration Number
                            <span className="ml-1 text-red-500">*</span>
                          </label>

                          <input
                            value={customerKyc.cinNumber}
                            onChange={(event) =>
                              updateKycField(
                                "cinNumber",

                                event.target.value.toUpperCase(),
                              )
                            }
                            placeholder="Enter registration number"
                            className={formControlClass}
                          />

                          <ErrorText>{kycErrors.cinNumber}</ErrorText>
                        </div>

                        <DocumentUpload
                          label="Registration Document"
                          required
                          document={customerKyc.documents?.cin}
                          error={kycErrors.cinDocument}
                          onChange={(event) =>
                            updateKycDocument(
                              "cin",

                              event.target.files?.[0],
                            )
                          }
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end border-t border-slate-100 pt-5">
                    <button
                      type="button"
                      onClick={submitCustomerKyc}
                      disabled={isSubmittingKyc}
                      className={primaryButtonClass}
                    >
                      {isSubmittingKyc ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Verifying KYC
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={17} />
                          Submit & Verify KYC
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {purchaseStep === 3 && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
              <div>
                <h3 className="text-lg font-bold text-[#0C1B3A]">
                  Select Payment Method
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Choose how you want to pay for this number.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {paymentMethods.map((method) => {
                    const MethodIcon = method.icon;

                    const selected = paymentMethod === method.id;

                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => changePurchasePaymentMethod(method.id)}
                        className={`rounded-2xl border p-4 text-left transition ${
                          selected
                            ? "border-[#C89B3C] bg-[#C89B3C]/10"
                            : "border-slate-200 bg-white hover:border-[#C89B3C]/50"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                              selected
                                ? "bg-[#0C1B3A] text-white"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            <MethodIcon size={18} />
                          </span>

                          <div>
                            <p className="text-sm font-bold text-[#0C1B3A]">
                              {method.label}
                            </p>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                              {method.description}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {paymentMethod === "wallet" && (
                  <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-emerald-700">
                          Available Wallet Balance
                        </p>

                        <p className="mt-1 text-2xl font-bold text-emerald-700">
                          {formatCurrency(wallet.balance)}
                        </p>
                      </div>

                      <WalletCards size={28} className="text-emerald-600" />
                    </div>
                  </div>
                )}

                {paymentMethod === "upi" && (
                  <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-[#F8F5EF] p-4">
                    <div>
                      <p className="text-sm font-bold text-[#0C1B3A]">
                        Select UPI Application
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Choose Google Pay, PhonePe, Paytm, BHIM or another UPI
                        app.
                      </p>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {PURCHASE_UPI_APPS.map((app) => {
                        const selected = selectedPurchaseUpiApp === app.id;

                        return (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => {
                              setSelectedPurchaseUpiApp(app.id);

                              setPurchasePaymentError("");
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
                        <span className="ml-1 text-red-500">*</span>
                      </label>

                      <div className="relative">
                        <Smartphone
                          size={18}
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          value={purchaseUpiId}
                          onChange={(event) => {
                            setPurchaseUpiId(
                              event.target.value
                                .replace(/\s/g, "")
                                .toLowerCase(),
                            );

                            setPurchasePaymentError("");
                          }}
                          placeholder="example@upi"
                          className={`${formControlClass} pl-11`}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === "card" && (
                  <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-[#F8F5EF] p-4">
                    <div className="flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0C1B3A]/10 text-[#0C1B3A]">
                        <CreditCard size={18} />
                      </span>

                      <div>
                        <p className="text-sm font-bold text-[#0C1B3A]">
                          Card Information
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Enter your debit or credit card details.
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Cardholder Name
                          <span className="ml-1 text-red-500">*</span>
                        </label>

                        <input
                          value={purchaseCardForm.holderName}
                          onChange={(event) =>
                            updatePurchaseCardField(
                              "holderName",

                              event.target.value,
                            )
                          }
                          placeholder="Name shown on card"
                          autoComplete="cc-name"
                          className={formControlClass}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Card Number
                          <span className="ml-1 text-red-500">*</span>
                        </label>

                        <div className="relative">
                          <CreditCard
                            size={18}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                          />

                          <input
                            inputMode="numeric"
                            value={purchaseCardForm.cardNumber}
                            onChange={(event) =>
                              updatePurchaseCardField(
                                "cardNumber",

                                event.target.value,
                              )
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
                          <span className="ml-1 text-red-500">*</span>
                        </label>

                        <input
                          inputMode="numeric"
                          value={purchaseCardForm.expiry}
                          onChange={(event) =>
                            updatePurchaseCardField(
                              "expiry",

                              event.target.value,
                            )
                          }
                          placeholder="MM/YY"
                          autoComplete="cc-exp"
                          className={formControlClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          CVV
                          <span className="ml-1 text-red-500">*</span>
                        </label>

                        <div className="relative">
                          <LockKeyhole
                            size={17}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                          />

                          <input
                            type="password"
                            inputMode="numeric"
                            value={purchaseCardForm.cvv}
                            onChange={(event) =>
                              updatePurchaseCardField(
                                "cvv",

                                event.target.value,
                              )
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
                      Your card details are used only for this simulated
                      checkout.
                    </div>
                  </div>
                )}

                {paymentMethod === "net_banking" && (
                  <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-[#F8F5EF] p-4">
                    <div>
                      <p className="text-sm font-bold text-[#0C1B3A]">
                        Select Your Bank
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Choose a popular bank or select another supported bank.
                      </p>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {PURCHASE_POPULAR_BANKS.map((bank) => {
                        const selected = selectedPurchaseBank === bank.id;

                        return (
                          <button
                            key={bank.id}
                            type="button"
                            onClick={() => {
                              setSelectedPurchaseBank(bank.id);

                              setPurchasePaymentError("");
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
                          PURCHASE_POPULAR_BANKS.some(
                            (bank) => bank.id === selectedPurchaseBank,
                          )
                            ? ""
                            : selectedPurchaseBank
                        }
                        onChange={(event) => {
                          setSelectedPurchaseBank(event.target.value);

                          setPurchasePaymentError("");
                        }}
                        className={formControlClass}
                      >
                        <option value="">Select another bank</option>

                        {PURCHASE_OTHER_BANKS.map((bank) => (
                          <option key={bank.id} value={bank.id}>
                            {bank.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {purchasePaymentError && (
                  <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
                    <p className="text-sm font-semibold text-red-700">
                      {purchasePaymentError}
                    </p>
                  </div>
                )}

                <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                  <input
                    type="checkbox"
                    checked={autoRenew}
                    onChange={(event) => setAutoRenew(event.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#0C1B3A]"
                  />

                  <span>
                    <span className="block text-sm font-bold text-[#0C1B3A]">
                      Enable automatic monthly renewal
                    </span>

                    <span className="mt-1 block text-xs leading-5 text-slate-500">
                      The monthly rental and GST will be deducted automatically
                      from the shared account wallet.
                    </span>
                  </span>
                </label>
              </div>

              <div className="rounded-[2rem] border border-[#E7E2D8] bg-[#F8F5EF] p-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C89B3C]">
                  Payment Summary
                </p>

                <h3 className="mt-2 text-lg font-bold text-[#0C1B3A]">
                  {selectedNumber?.phoneNumber}
                </h3>

                <div className="mt-5 space-y-3">
                  {[
                    [
                      "Number Setup",

                      formatCurrency(purchaseSummary.setupPrice),
                    ],
                    [
                      "First Month Rental",

                      formatCurrency(purchaseSummary.monthlyPrice),
                    ],
                    ["Subtotal", formatCurrency(purchaseSummary.subtotal)],
                    ["GST (18%)", formatCurrency(purchaseSummary.gstAmount)],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between gap-4"
                    >
                      <span className="text-sm font-medium text-slate-500">
                        {label}
                      </span>

                      <span className="text-sm font-bold text-[#0C1B3A]">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="my-4 border-t border-slate-200" />

                <div className="flex items-center justify-between gap-4">
                  <span className="font-bold text-[#0C1B3A]">Total Amount</span>

                  <span className="text-2xl font-bold text-[#0C1B3A]">
                    {formatCurrency(purchaseSummary.totalAmount)}
                  </span>
                </div>

                {paymentMethod === "wallet" &&
                  wallet.balance < purchaseSummary.totalAmount && (
                    <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                      Insufficient wallet balance. Add{" "}
                      {formatCurrency(
                        purchaseSummary.totalAmount - wallet.balance,
                      )}{" "}
                      to continue.
                    </p>
                  )}
              </div>
            </div>
          )}

          <div className="sticky bottom-0 z-20 -mx-6 -mb-6 mt-7 flex flex-col-reverse gap-3 border-t border-slate-200 bg-white px-6 pb-6 pt-5 shadow-[0_-12px_28px_rgba(15,23,42,0.06)] sm:flex-row sm:justify-between">
            {" "}
            <button
              type="button"
              onClick={() => {
                if (purchaseStep === 1) {
                  closePurchaseModal();
                  return;
                }

                if (purchaseStep === 3 && shouldSkipKycStep) {
                  setPurchaseStep(1);
                  return;
                }

                setPurchaseStep((previous) => previous - 1);
              }}
              disabled={isProcessing || isSubmittingKyc}
              className={secondaryButtonClass}
            >
              {purchaseStep === 1 ? "Cancel" : "Previous"}
            </button>
            {purchaseStep < 3 ? (
              <button
                type="button"
                onClick={goToNextStep}
                disabled={isProcessing || isSubmittingKyc}
                className={primaryButtonClass}
              >
                Continue
                <ChevronRight size={17} />
              </button>
            ) : (
              <button
                type="button"
                onClick={purchaseNumber}
                disabled={isProcessing}
                className={primaryButtonClass}
              >
                {isProcessing ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Processing Purchase
                  </>
                ) : (
                  <>
                    <CircleDollarSign size={17} />
                    Pay {formatCurrency(purchaseSummary.totalAmount)}
                  </>
                )}
              </button>
            )}
          </div>
        </Modal>
      )}
      {editNameModalOpen && editNameItem && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSavingName) {
              closeEditNameModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-number-name-title"
            className="w-full max-w-lg overflow-hidden rounded-[2rem] border border-white/20 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#142D5C] px-6 py-5 text-white">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-[#E8C76A]">
                  <SquarePen size={20} />
                </span>

                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E8C76A]">
                    Phone Number Settings
                  </p>

                  <h2
                    id="edit-number-name-title"
                    className="mt-1 text-2xl font-bold"
                  >
                    Edit Number Name
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-slate-300">
                    Change the display name used to identify this business phone
                    number.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeEditNameModal}
                disabled={isSavingName}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white/10 transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Close edit name modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <div className="rounded-2xl border border-slate-200 bg-[#F8F5EF] p-4">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  Phone Number
                </p>

                <p className="mt-2 text-lg font-bold text-[#0C1B3A]">
                  {editNameItem.phoneNumber}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {editNameItem.city}, {editNameItem.state},{" "}
                  {editNameItem.country}
                </p>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="edit-number-name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Number Display Name
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <input
                  id="edit-number-name"
                  value={editNumberName}
                  maxLength={60}
                  autoFocus
                  disabled={isSavingName}
                  onChange={(event) => {
                    setEditNumberName(event.target.value);

                    if (editNameError) {
                      setEditNameError("");
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !isSavingName) {
                      event.preventDefault();

                      saveNumberName();
                    }
                  }}
                  placeholder="Example: Bengaluru Sales Number"
                  className={`${formControlClass} ${
                    editNameError
                      ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                      : ""
                  }`}
                />

                <div className="mt-2 flex items-start justify-between gap-4">
                  <ErrorText>{editNameError}</ErrorText>

                  <span
                    className={`ml-auto text-xs font-medium ${
                      editNumberName.length >= 55
                        ? "text-amber-600"
                        : "text-slate-400"
                    }`}
                  >
                    {editNumberName.length}/60
                  </span>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-sky-200 bg-sky-50 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={18}
                    className="mt-0.5 shrink-0 text-sky-600"
                  />

                  <div>
                    <p className="text-sm font-bold text-sky-900">
                      Only the display name will change
                    </p>

                    <p className="mt-1 text-xs leading-5 text-sky-700">
                      The phone number, pricing, billing, KYC and SIP trunk
                      configuration will remain unchanged.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeEditNameModal}
                  disabled={isSavingName}
                  className={secondaryButtonClass}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={saveNumberName}
                  disabled={isSavingName || !editNumberName.trim()}
                  className={primaryButtonClass}
                >
                  {isSavingName ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Saving Name
                    </>
                  ) : (
                    <>
                      <Check size={17} />
                      Save Name
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {deleteModalOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) {
              closeDeleteModal();
            }
          }}
        >
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <Trash2 size={28} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-bold text-slate-900">
                  Release Phone Number?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  The number will be removed from your account and future
                  renewals will stop.
                </p>
              </div>

              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleting}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Close release confirmation"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle
                  size={20}
                  className="mt-0.5 shrink-0 text-red-600"
                />

                <div>
                  <p className="text-sm font-bold text-red-800">
                    You are releasing this phone number.
                  </p>

                  <p className="mt-1 text-sm leading-6 text-red-700">
                    The live number profile and SIP assignment will be removed.
                    Historical payment and wallet records will be preserved.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                Selected Phone Number
              </p>

              <p className="mt-2 break-words text-lg font-bold text-slate-900">
                {deleteItem?.phoneNumber || "—"}
              </p>

              <p className="mt-1 text-sm font-medium text-slate-500">
                {deleteItem?.name || "Business phone number"}
              </p>
            </div>

            <div className="mt-5">
              <p className="text-sm font-semibold text-slate-700">
                The following associated records will also be removed:
              </p>

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[
                  "SIP trunk assignment",
                  "Future renewals",
                  "Live number profile",
                  "Number settings",
                ].map((record) => (
                  <div
                    key={record}
                    className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />

                    <span className="text-xs font-medium text-slate-600">
                      {record}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-5 text-sm leading-6 text-slate-600">
              Are you sure you want to release{" "}
              <span className="font-bold text-slate-900">
                {deleteItem?.phoneNumber}
              </span>
              ?
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleting}
                className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmReleaseNumber}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Releasing Number...
                  </>
                ) : (
                  <>
                    <Trash2 size={17} />
                    Release Number
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentCallGateways;
