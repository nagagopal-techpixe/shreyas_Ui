import { useEffect, useState } from "react";
import {
  Link2, Users, Megaphone, Search, RefreshCw, CheckCircle2,
  Mail, Phone, AlertCircle, Loader2, Trash2, ChevronLeft,
  ChevronRight, MonitorPlay, Plus, Eye, X, Settings,
  ChevronDown, ChevronUp,
} from "lucide-react";

import {
  getGoogleAdsStatus,
  getGoogleAdsAuthUrl,
  getGoogleAdsCampaigns,
  getGoogleAdsLeads,
  updateGoogleAdsLeadStatus,
  deleteGoogleAdsLead,
  saveGoogleAdsApp,
  deleteAdAccount,
} from "./googleAdsApi.js";

function GoogleIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function YouTubeIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#FF0000">
      <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.54 3.5 12 3.5 12 3.5s-7.54 0-9.38.55A3.02 3.02 0 0 0 .5 6.19C0 8.04 0 12 0 12s0 3.96.5 5.81a3.02 3.02 0 0 0 2.12 2.14C4.46 20.5 12 20.5 12 20.5s7.54 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14C24 15.96 24 12 24 12s0-3.96-.5-5.81zM9.75 15.02V8.98L15.5 12l-5.75 3.02z" />
    </svg>
  );
}

const PLATFORM_META = {
  search: { label: "Google Search", icon: GoogleIcon, chip: "bg-blue-50 text-blue-700 ring-blue-200" },
  youtube: { label: "YouTube", icon: YouTubeIcon, chip: "bg-red-50 text-red-700 ring-red-200" },
  gmail: { label: "Gmail", icon: GoogleIcon, chip: "bg-orange-50 text-orange-700 ring-orange-200" },
  display: { label: "Display", icon: MonitorPlay, chip: "bg-purple-50 text-purple-700 ring-purple-200" },
  unknown: { label: "Google Ads", icon: GoogleIcon, chip: "bg-slate-50 text-slate-600 ring-slate-200" },
};

const STATUS_OPTIONS = ["new", "contacted", "converted"];
const STATUS_META = {
  new: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  contacted: "bg-amber-50 text-amber-700 ring-amber-200",
  converted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

function PlatformBadge({ platform }) {
  const meta = PLATFORM_META[platform] || PLATFORM_META.unknown;
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${meta.chip}`}>
      <Icon size={13} />
      {meta.label}
    </span>
  );
}

function StatusSelect({ value, onChange, disabled }) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className={`appearance-none rounded-full border-0 px-2.5 py-1 text-xs font-medium capitalize ring-1 outline-none focus:ring-2 disabled:opacity-50 ${STATUS_META[value] || STATUS_META.new}`}
    >
      {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
    </select>
  );
}

function formatRelativeTime(isoString) {
  if (!isoString) return "—";
  const diffMs = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const DEFAULT_REDIRECT_URI = "https://jenifer-isotonic-krissy.ngrok-free.dev/api/v1/google-ads/callback";

export default function GoogleAdsLeadList() {
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState(null);
  const [adsStatus, setAdsStatus] = useState({ connected: false, apps: [], connections: [] });

  const [showNewConnectionForm, setShowNewConnectionForm] = useState(false);
  const [formData, setFormData] = useState({
    appName: "", clientId: "", clientSecret: "",
    developerToken: "", redirectUri: DEFAULT_REDIRECT_URI, webhookKey: "",
  });
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  const [expandedApp, setExpandedApp] = useState(null);
  const [deletingClientId, setDeletingClientId] = useState(null);

  const [campaigns, setCampaigns] = useState([]);
  const [campaignsLoading, setCampaignsLoading] = useState(false);

  const [leads, setLeads] = useState([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadsError, setLeadsError] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [rowActionId, setRowActionId] = useState(null);

  const loadStatus = async () => {
    setStatusLoading(true);
    setStatusError(null);
    try {
      const res = await getGoogleAdsStatus();
      setAdsStatus(res.data);
    } catch (error) {
      setStatusError(error.message);
    } finally {
      setStatusLoading(false);
    }
  };

  const loadCampaigns = async (customerId) => {
    setCampaignsLoading(true);
    try {
      const res = await getGoogleAdsCampaigns(customerId);
      setCampaigns(res.data || []);
    } catch {
      setCampaigns([]);
    } finally {
      setCampaignsLoading(false);
    }
  };

  const loadLeads = async (searchTerm = search, pageNum = page, customerId = null) => {
    setLeadsLoading(true);
    setLeadsError(null);
    try {
      const res = await getGoogleAdsLeads({ search: searchTerm, page: pageNum, limit: 50, customerId });
      const items = res.data?.items || [];
      setLeads(items);
      setTotal(res.data?.total ?? items.length);
      setPages(res.data?.pages ?? 1);
    } catch (error) {
      setLeadsError(error.message);
    } finally {
      setLeadsLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const success = params.get("success");
    const error = params.get("error");
    if (success === "true") {
      window.history.replaceState({}, "", window.location.pathname);
      loadStatus();
    }
    if (error) {
      alert(`Google Ads connection failed: ${decodeURIComponent(error)}`);
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  useEffect(() => { loadStatus(); }, []);

  useEffect(() => {
    if (!expandedApp) return;
    const activeApp = adsStatus.apps?.find((a) => a.clientId === expandedApp);
    if (!activeApp) return;
    const timer = setTimeout(() => {
      setPage(1);
      loadLeads(search, 1, activeApp.account?.customerId);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!expandedApp) return;
    const activeApp = adsStatus.apps?.find((a) => a.clientId === expandedApp);
    if (!activeApp) return;
    loadLeads(search, page, activeApp.account?.customerId);
  }, [page]);

  const handleViewToggle = (app) => {
    const isExpanding = expandedApp !== app.clientId;
    setExpandedApp(isExpanding ? app.clientId : null);
    setSearch("");
    setPage(1);
    if (isExpanding) {
      loadCampaigns(app.account?.customerId);
      loadLeads("", 1, app.account?.customerId);
    } else {
      setCampaigns([]);
      setLeads([]);
      setTotal(0);
    }
  };

  const handleRefresh = () => {
    loadStatus();
    if (expandedApp) {
      const activeApp = adsStatus.apps?.find((a) => a.clientId === expandedApp);
      if (activeApp) {
        loadCampaigns(activeApp.account?.customerId);
        loadLeads(search, page, activeApp.account?.customerId);
      }
    }
  };

  const handleSaveAndConnect = async () => {
    setFormError(null);
    if (!formData.clientId || !formData.clientSecret || !formData.developerToken || !formData.webhookKey) {
      setFormError("Client ID, Client Secret, Developer Token and Webhook Key are required.");
      return;
    }
    setFormSaving(true);
    try {
      const savedApp = await saveGoogleAdsApp(formData);
      const savedClientId = formData.clientId;
      setShowNewConnectionForm(false);
      setFormData({ appName: "", clientId: "", clientSecret: "", developerToken: "", redirectUri: DEFAULT_REDIRECT_URI, webhookKey: "" });
      const res = await getGoogleAdsAuthUrl(savedClientId);
      if (res?.data?.authUrl) window.location.href = res.data.authUrl;
    } catch (error) {
      setFormError(error.message);
      setFormSaving(false);
    }
  };

  const handleDeleteAdAccount = async (clientId) => {
    if (!window.confirm("Delete this ad account? All related leads and campaigns will be permanently deleted.")) return;
    setDeletingClientId(clientId);
    try {
      await deleteAdAccount(clientId);
      if (expandedApp === clientId) {
        setExpandedApp(null);
        setCampaigns([]);
        setLeads([]);
        setTotal(0);
      }
      await loadStatus();
    } catch (error) {
      alert(`Failed to delete: ${error.message}`);
    } finally {
      setDeletingClientId(null);
    }
  };

  const handleStatusChange = async (leadId, newStatus) => {
    setRowActionId(leadId);
    const previous = leads;
    setLeads((cur) => cur.map((l) => (l._id === leadId ? { ...l, status: newStatus } : l)));
    try {
      await updateGoogleAdsLeadStatus(leadId, newStatus);
    } catch (error) {
      setLeads(previous);
      alert(`Couldn't update status: ${error.message}`);
    } finally {
      setRowActionId(null);
    }
  };

  const handleDeleteLead = async (leadId) => {
    if (!window.confirm("Delete this lead? This can't be undone.")) return;
    setRowActionId(leadId);
    try {
      await deleteGoogleAdsLead(leadId);
      setLeads((cur) => cur.filter((l) => l._id !== leadId));
      setTotal((t) => Math.max(0, t - 1));
    } catch (error) {
      alert(`Couldn't delete lead: ${error.message}`);
    } finally {
      setRowActionId(null);
    }
  };

  const apps = adsStatus.apps || [];
  const activeApp = apps.find((a) => a.clientId === expandedApp);

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span>Integrations</span>
            <span>›</span>
            <span
              className={activeApp ? "cursor-pointer text-slate-400 hover:text-slate-600" : "text-slate-600"}
              onClick={() => {
                if (activeApp) {
                  setExpandedApp(null);
                  setCampaigns([]);
                  setLeads([]);
                  setTotal(0);
                }
              }}
            >
              Google Ads Leads
            </span>
            {activeApp && (
              <>
                <span>›</span>
                <span className="text-slate-600">{activeApp.appName || activeApp.clientId}</span>
              </>
            )}
          </div>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            {activeApp ? (activeApp.appName || activeApp.clientId) : "Google Ads Leads"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {activeApp
              ? `Showing campaigns and leads for ${activeApp.appName || activeApp.clientId}`
              : "Connect Google Ads so leads from your Search, YouTube, and Display campaigns land here automatically."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { setShowNewConnectionForm((v) => !v); setFormError(null); }}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus size={15} />
            New Connection
          </button>
          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {/* New Connection Form */}
      {showNewConnectionForm && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings size={16} className="text-indigo-600" />
              <h2 className="font-semibold text-slate-900">New Google Ads Connection</h2>
            </div>
            <button onClick={() => setShowNewConnectionForm(false)} className="text-slate-400 hover:text-slate-600">
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">App Name (optional)</label>
              <input
                value={formData.appName}
                onChange={(e) => setFormData((p) => ({ ...p, appName: e.target.value }))}
                placeholder="e.g. My Business"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Client ID *</label>
              <input
                value={formData.clientId}
                onChange={(e) => setFormData((p) => ({ ...p, clientId: e.target.value }))}
                placeholder="xxxxx.apps.googleusercontent.com"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Client Secret *</label>
              <input
                type="password"
                value={formData.clientSecret}
                onChange={(e) => setFormData((p) => ({ ...p, clientSecret: e.target.value }))}
                placeholder="Enter client secret"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Developer Token *</label>
              <input
                value={formData.developerToken}
                onChange={(e) => setFormData((p) => ({ ...p, developerToken: e.target.value }))}
                placeholder="Enter developer token"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Redirect URI</label>
              <input
                value={formData.redirectUri}
                onChange={(e) => setFormData((p) => ({ ...p, redirectUri: e.target.value }))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Webhook Key *</label>
              <input
                value={formData.webhookKey}
                onChange={(e) => setFormData((p) => ({ ...p, webhookKey: e.target.value }))}
                placeholder="Paste this key in Google Ads lead form webhook settings"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          {formError && (
            <div className="flex items-center gap-2 text-sm text-red-600">
              <AlertCircle size={14} />
              {formError}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowNewConnectionForm(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAndConnect}
              disabled={formSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {formSaving ? <Loader2 size={14} className="animate-spin" /> : <Link2 size={14} />}
              Save & Connect
            </button>
          </div>
        </div>
      )}

      {/* Status loading / error */}
      {statusLoading && (
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 size={16} className="animate-spin" />
          Checking connection status…
        </div>
      )}

      {statusError && (
        <div className="flex items-center gap-2 text-sm text-red-600">
          <AlertCircle size={16} />
          Couldn't load connection status: {statusError}
        </div>
      )}

      {/* No apps */}
      {!statusLoading && !statusError && apps.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
          <Megaphone className="mx-auto mb-3 text-slate-400" size={28} />
          <p className="font-medium text-slate-700">No Google Ads accounts connected yet</p>
          <p className="mt-1 text-sm text-slate-500">Click "New Connection" to add your first Google Ads account.</p>
        </div>
      )}

      {/* Apps list */}
      {!statusLoading && !statusError && apps.map((app) => (
        <div key={app.clientId} className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white ring-1 ring-slate-200">
                <GoogleIcon size={22} />
              </div>
              <div>
                <p className="font-semibold text-slate-900">{app.appName || app.clientId}</p>
                <p className="text-sm text-slate-500">
                  {app.account
                    ? `Connected · ${app.account.customerName || app.account.customerId}`
                    : "Not connected yet"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleViewToggle(app)}
                disabled={!app.account}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <Eye size={14} />
                {expandedApp === app.clientId ? "Hide" : "View"}
                {expandedApp === app.clientId ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              </button>
              <button
                onClick={() => handleDeleteAdAccount(app.clientId)}
                disabled={deletingClientId === app.clientId}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
              >
                {deletingClientId === app.clientId ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                Delete Ad Account
              </button>
            </div>
          </div>

          {/* Connected account chip */}
          {app.account && (
            <div className="border-t border-slate-100 px-5 py-3 bg-slate-50/50">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                <CheckCircle2 size={12} className="text-emerald-500" />
                {app.account.customerName || app.account.customerId}
                <span className="ml-1 rounded-full bg-blue-50 px-1.5 py-0.5 text-xs text-blue-700 ring-1 ring-blue-200">
                  Google Ads
                </span>
              </span>
            </div>
          )}
        </div>
      ))}

      {/* Campaigns & Leads — only when app expanded */}
      {expandedApp && activeApp && (
        <>
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Megaphone size={16} className="text-slate-400" />
              <h2 className="text-lg font-semibold text-slate-900">Campaigns</h2>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Campaign</th>
                    <th className="px-5 py-3 font-medium">Platform</th>
                    <th className="px-5 py-3 font-medium">Leads</th>
                    <th className="px-5 py-3 font-medium">Last Lead</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {campaignsLoading && (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-slate-400">
                        <Loader2 size={16} className="mx-auto animate-spin" />
                      </td>
                    </tr>
                  )}
                  {!campaignsLoading && campaigns.map((c) => (
                    <tr key={c.campaignId} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5 font-medium text-slate-800">{c.campaignName || c.campaignId}</td>
                      <td className="px-5 py-3.5"><PlatformBadge platform={c.platform} /></td>
                      <td className="px-5 py-3.5 text-slate-700">{c.leadCount}</td>
                      <td className="px-5 py-3.5 text-slate-500">{formatRelativeTime(c.lastLeadAt)}</td>
                    </tr>
                  ))}
                  {!campaignsLoading && campaigns.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-slate-400">
                        No campaign activity yet — this fills in as leads come through.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-slate-400" />
                <h2 className="text-lg font-semibold text-slate-900">Captured Leads</h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">{total}</span>
              </div>
              <div className="relative w-full max-w-xs">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search leads..."
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Name</th>
                    <th className="px-5 py-3 font-medium">Contact</th>
                    <th className="px-5 py-3 font-medium">Platform</th>
                    <th className="px-5 py-3 font-medium">Campaign</th>
                    <th className="px-5 py-3 font-medium">Received</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leadsLoading && (
                    <tr>
                      <td colSpan={7} className="px-5 py-8 text-center text-slate-400">
                        <Loader2 size={16} className="mx-auto animate-spin" />
                      </td>
                    </tr>
                  )}
                  {leadsError && !leadsLoading && (
                    <tr>
                      <td colSpan={7} className="px-5 py-8 text-center text-red-600">
                        Couldn't load leads: {leadsError}
                      </td>
                    </tr>
                  )}
                  {!leadsLoading && !leadsError && leads.map((l) => {
                    const rowBusy = rowActionId === l._id;
                    return (
                      <tr key={l._id || l.googleLeadId} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3.5 font-medium text-slate-800">
                          {l.name || "—"}
                          {l.isTest && (
                            <span className="ml-1.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">test</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          <div className="flex flex-col gap-0.5">
                            <span className="inline-flex items-center gap-1.5">
                              <Phone size={12} className="text-slate-400" />
                              {l.phone || "—"}
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                              <Mail size={12} />
                              {l.email || "—"}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5"><PlatformBadge platform={l.platform} /></td>
                        <td className="px-5 py-3.5 text-slate-600">{l.campaignName || l.campaignId || "—"}</td>
                        <td className="px-5 py-3.5 text-slate-500">{formatRelativeTime(l.createdTimeOnGoogle || l.createdAt)}</td>
                        <td className="px-5 py-3.5">
                          <StatusSelect value={l.status} disabled={rowBusy} onChange={(s) => handleStatusChange(l._id, s)} />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            onClick={() => handleDeleteLead(l._id)}
                            disabled={rowBusy}
                            title="Delete lead"
                            className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {!leadsLoading && !leadsError && leads.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-8 text-center text-slate-400">
                        {search ? "No leads match your search." : "No leads captured yet."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {!leadsLoading && !leadsError && leads.length > 0 && pages > 1 && (
                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm text-slate-500">
                  <span>Page {page} of {pages}</span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="rounded-md p-1.5 hover:bg-slate-100 disabled:opacity-40">
                      <ChevronLeft size={16} />
                    </button>
                    <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page >= pages} className="rounded-md p-1.5 hover:bg-slate-100 disabled:opacity-40">
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}