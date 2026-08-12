import { lazy } from "react";
import { STORAGE_KEYS, getStoredAccessList } from "../constants/storageKeys";

const Dashboard = lazy(() => import("../Pages/Dashboard.jsx"));
const PlotList = lazy(() => import("../Pages/Plots/PlotList.jsx"));
const CustomerList = lazy(() => import("../Pages/Customers/CustomerList.jsx"));
const AllEnquiries = lazy(() => import("../Pages/Enquiries/AllEnquiries.jsx"));
const SiteVisitList = lazy(() => import("../Pages/Visits/SiteVisitList.jsx"));
const UserList = lazy(() => import("../Pages/Users/UserList.jsx"));
const LeadDetails = lazy(() => import("../Pages/Users/LeadDetails.jsx"));
const JobRoleMaster = lazy(() => import("../Pages/Roles/JobRoleMaster.jsx"));
const RoleList = lazy(() => import("../Pages/Roles/RoleList.jsx"));
const FollowUpList = lazy(() => import("../Pages/FollowUps/FollowUpList.jsx"));
const AdLeadList = lazy(() => import("../Pages/AdLeads/AdLeadList.jsx"));
const GoogleAdsLeadList = lazy(() => import("../Pages/GoogleAds/GoogleAdsLeadList.jsx"));
const WebhooksPage = lazy(() => import("../Pages/webhook/WebhooksPage.jsx"));

const LeadAutomation = lazy(
  () => import("../Pages/LeadAutomation/LeadAutomation.jsx"),
);

const EmailGateways = lazy(() => import("../Pages/Gateways/EmailGateways.jsx"));

const SmsApiGateways = lazy(
  () => import("../Pages/Gateways/SmsApiGateways.jsx"),
);

const WhatsAppCloudApis = lazy(
  () => import("../Pages/Gateways/WhatsAppCloudApis.jsx"),
);

const AgentCallGateways = lazy(
  () => import("../Pages/Gateways/AgentCallGateways"),
);

const BrochureDownloadList = lazy(
  () => import("../Pages/BrochureDownloads/BrochureDownloadList.jsx"),
);

const mockPartnerDashboard = {
  partner: {
    id: "aabbccdd-1234-5678-90ab-cdef12345678",
    account_id: 500000,
    name: "John Doe",
    slug: "acme-partner",
    company: "Acme Corp",
    auth_id: "PA_XXXXXXXX",
    email: "admin@example.com",
    phone: "+919876543210",
    billing_model: "direct",
    is_active: true,
    is_verified: false,
    max_accounts: 1000,
    account_count: 23,
    balance: null,
    created_at: "2026-01-19T18:39:14.529435Z",
    updated_at: "2026-05-11T13:31:06.283235Z",
  },

  period: {
    from: "2026-04-12",
    to: "2026-05-12",
  },

  accounts: {
    total: 23,
    active: 23,
    customers: [
      {
        auth_id: "MA_XXXXXXXX",
        name: "John Doe",
        email: "john@example.com",
        phone: "+919876543210",
        is_active: true,
        created_at: "2026-02-06T06:50:07.722963+00:00",
      },
      {
        auth_id: "MA_YYYYYYYY",
        name: "Acme Corp",
        email: "admin@example.com",
        phone: "+919876543210",
        is_active: true,
        created_at: "2026-02-09T09:34:48.330015+00:00",
      },
    ],
  },

  total_balance: "1003058.82000",
  currency: "INR",

  calls: {
    total_calls: 210,
    answered_calls: 178,
    total_minutes: 157.2,
    total_cost: "108.24",
  },

  traffic: {
    inbound: {
      total_calls: 28,
      answered_calls: 20,
      total_minutes: 25.5,
      total_cost: "17.26",
    },

    outbound: {
      total_calls: 182,
      answered_calls: 158,
      total_minutes: 131.7,
      total_cost: "90.98",
    },
  },

  by_product: {
    sip_trunking: {
      total_calls: 8,
      answered_calls: 0,
      total_minutes: 0,
      total_cost: "0.16",
    },

    voice_api: {
      total_calls: 202,
      answered_calls: 178,
      total_minutes: 157.2,
      total_cost: "108.08",
    },
  },

  time_series: [
    {
      date: "2026-04-15",
      total_calls: 38,
      answered_calls: 23,
      total_minutes: 5.8,
      total_cost: "7.21",

      inbound: {
        total_calls: 2,
        answered_calls: 0,
        total_minutes: 0,
      },

      outbound: {
        total_calls: 36,
        answered_calls: 23,
        total_minutes: 5.8,
      },
    },
    {
      date: "2026-04-16",
      total_calls: 69,
      answered_calls: 60,
      total_minutes: 30.7,
      total_cost: "26.48",

      inbound: {
        total_calls: 2,
        answered_calls: 0,
        total_minutes: 0,
      },

      outbound: {
        total_calls: 67,
        answered_calls: 60,
        total_minutes: 30.7,
      },
    },
  ],
};

const toNumber = (value) => {
  const number = Number(value);

  return Number.isFinite(number) ? number : 0;
};

const calculateAnswerRate = (answeredCalls, totalCalls) => {
  const answered = toNumber(answeredCalls);
  const total = toNumber(totalCalls);

  if (total === 0) {
    return 0;
  }

  return (answered / total) * 100;
};

const formatPercentage = (value) => {
  return `${toNumber(value).toFixed(1)}%`;
};

const formatMinutes = (minutes) => {
  const totalMinutes = toNumber(minutes);
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = Math.round(totalMinutes % 60);

  if (hours > 0) {
    return `${hours}h ${remainingMinutes}m`;
  }

  return `${totalMinutes.toFixed(1)} min`;
};

const TrunkProfileDashboard = lazy(
  () => import("../Pages/Gateways/TrunkProfileDashboard"),
);

export const appRoutes = [
  {
    name: "Admin Dashboard",
    accessName: "Admin Dashboard",
    path: "",
    element: Dashboard,
  },
  {
    name: "Job Role Master",
    accessName: "Job Role Master",
    path: "role-master",
    element: JobRoleMaster,
  },
  {
    name: "Meta Ad Leads",
    accessName: "Ad Leads",
    path: "ad-leads",
    element: AdLeadList,
    group: "Ads",
  },
  {
    name: "Google Ads Leads",
    accessName: "Google Ads Leads",
    path: "google-ads-leads",
    element: GoogleAdsLeadList,
    group: "Ads",
  },
{
  name: "Webhooks",
  accessName: "Webhooks",
  path: "outbound-webhooks",
 element: WebhooksPage, 
  group: "Ads",
},
  {
    name: "Job Roles",
    accessName: "Job Roles",
    path: "roles",
    element: RoleList,
  },
  {
    name: "Plot Management",
    accessName: "Plot Management",
    path: "plots",
    element: PlotList,
  },

  {
    name: "Email Gateways",
    accessName: "Gateway",
    path: "gateway/email",
    element: EmailGateways,
    hideInSidebar: true,
  },
  {
    name: "SMS API Gateway",
    accessName: "Gateway",
    path: "gateway/sms/api",
    element: SmsApiGateways,
    hideInSidebar: true,
  },
  {
    name: "WhatsApp Cloud APIs",
    accessName: "Gateway",
    path: "gateway/whatsapp/cloud/api",
    element: WhatsAppCloudApis,
    hideInSidebar: true,
  },
  {
    name: "Vobiz SIP Trunks",
    accessName: "Gateway",
    path: "gateway/agentcall",
    element: AgentCallGateways,
    hideInSidebar: true,
  },

  {
    name: "Vobiz Trunk Profile",
    accessName: "Gateway",
    path: "gateway/agentcall/:trunkId/profile",
    element: TrunkProfileDashboard,
    hideInSidebar: true,
  },

  {
    name: "Lead Automation",
    accessName: "Lead Automation",
    path: "lead-automation",
    element: LeadAutomation,
  },

  {
    name: "Registered User List",
    accessName: "Registered User List",
    path: "users",
    element: UserList,
  },

  {
    name: "Brochure Downloads",
    accessName: "Brochure Downloads",
    path: "brochure-downloads",
    element: BrochureDownloadList,
  },

  {
    name: "Lead Details",
    accessName: "Registered User List",
    path: "registered-users/:id",
    element: LeadDetails,
    hideInSidebar: true,
  },
  {
    name: "Call Follow-ups",
    accessName: "Follow Ups",
    path: "call-follow-ups",
    element: FollowUpList,
  },
  {
    name: "Call Enquiries",
    accessName: "All Enquiries",
    path: "callenquiries",
    element: AllEnquiries,
  },
  {
    name: "Site Visits",
    accessName: "Site Visits",
    path: "site-visits",
    element: SiteVisitList,
  },
  {
    name: "Customers",
    accessName: "Customers",
    path: "customers",
    element: CustomerList,
  },
];

const normalizeText = (value = "") => {
  return String(value).trim().toLowerCase();
};

const isSuperAdmin = () => {
  const adminRole =
    localStorage.getItem(STORAGE_KEYS.ADMIN_ROLE) ||
    localStorage.getItem("adminRole") ||
    "Super Admin";

  const normalizedRole = normalizeText(adminRole);

  return normalizedRole === "super admin" || normalizedRole === "admin";
};

export const getAllowedRoutes = () => {
  if (isSuperAdmin()) {
    return appRoutes;
  }

  const savedAccessList = getStoredAccessList().map(normalizeText);

  return appRoutes.filter((route) => {
    const accessName = route.accessName || route.name;

    return (
      normalizeText(accessName) === normalizeText("Admin Dashboard") ||
      savedAccessList.includes(normalizeText(accessName))
    );
  });
};

export const hasRouteAccess = (routeName) => {
  if (isSuperAdmin()) {
    return true;
  }

  if (normalizeText(routeName) === normalizeText("Admin Dashboard")) {
    return true;
  }

  const savedAccessList = getStoredAccessList().map(normalizeText);

  return savedAccessList.includes(normalizeText(routeName));
};