import { useEffect, useState, useCallback } from "react";
import {
  Link2, Users, Megaphone, Search, RefreshCw, CheckCircle2,
  Mail, Phone, AlertCircle, Loader2, Trash2, ChevronLeft,
  ChevronRight, Plus, Eye, X, Settings, ArrowLeft,
} from "lucide-react";

import {
  getMetaStatus, getMetaAuthUrl, saveMetaApp,
  deleteMetaApp, disconnectMetaPage, getCampaigns, getLeads,
  updateLeadStatus, deleteLead,
} from "./adLeadsApi.js";

function FacebookIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.79 8.44-4.94 8.44-9.94Z" />
    </svg>
  );
}

function InstagramIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

const PLATFORM_META = {
  facebook: { label: "Facebook", icon: FacebookIcon, chip: "bg-blue-50 text-blue-700 ring-blue-200" },
  instagram: { label: "Instagram", icon: InstagramIcon, chip: "bg-pink-50 text-pink-700 ring-pink-200" },
};

const STATUS_OPTIONS = ["new", "contacted", "converted"];
const STATUS_META = {
  new: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  contacted: "bg-amber-50 text-amber-700 ring-amber-200",
  converted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

function PlatformBadge({ platform }) {
  const meta = PLATFORM_META[platform] || PLATFORM_META.facebook;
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
      {STATUS_OPTIONS.map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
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

const REDIRECT_BASE_URL = import.meta.env?.VITE_REDIRECT_URI || "http://localhost:5000";
const DEFAULT_REDIRECT_URI = `${REDIRECT_BASE_URL}/api/v1/meta/callback`;

// URL query param used to track which app's detail page is open,
// e.g. /dashboard/ad-leads?view=<appId>
const VIEW_PARAM = "view";

function getViewParamFromUrl() {
  return new URLSearchParams(window.location.search).get(VIEW_PARAM);
}

export default function AdLeadList() {
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState(null);
  const [metaStatus, setMetaStatus] = useState({ connected: false, connections: [], apps: [] });

  const [showNewConnectionForm, setShowNewConnectionForm] = useState(false);
  const [formData, setFormData] = useState({
    appId: "", appSecret: "", verifyToken: "",
    redirectUri: DEFAULT_REDIRECT_URI, appName: "",
  });
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  // Which app's detail page is open (null = list view)
  const [selectedAppId, setSelectedAppId] = useState(() => getViewParamFromUrl());
  const [connectingAppId, setConnectingAppId] = useState(null);
  const [disconnectingPageId, setDisconnectingPageId] = useState(null);
  const [deletingAppId, setDeletingAppId] = useState(null);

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
      const res = await getMetaStatus();
      setMetaStatus(res.data);
    } catch (error) {
      setStatusError(error.message);
    } finally {
      setStatusLoading(false);
    }
  };

  const loadCampaigns = async (pageIds = []) => {
    setCampaignsLoading(true);
    try {
      const res = await getCampaigns(pageIds);
      setCampaigns(res.data || []);
    } catch {
      setCampaigns([]);
    } finally {
      setCampaignsLoading(false);
    }
  };

  const loadLeads = async (searchTerm = search, pageNum = page, pageIds = []) => {
    setLeadsLoading(true);
    setLeadsError(null);
    try {
      const res = await getLeads({ search: searchTerm, page: pageNum, limit: 50, pageIds });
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
      const url = new URL(window.location.href);
      url.searchParams.delete("success");
      window.history.replaceState({}, "", url.pathname + url.search);
      loadStatus();
    }
    if (error) {
      alert(`Meta connection failed: ${decodeURIComponent(error)}`);
      const url = new URL(window.location.href);
      url.searchParams.delete("error");
      window.history.replaceState({}, "", url.pathname + url.search);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, []);

  // Keep state in sync with browser back/forward
  useEffect(() => {
    const onPopState = () => {
      setSelectedAppId(getViewParamFromUrl());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const activeApp = (metaStatus.apps || []).find((a) => a.appId === selectedAppId);

  // Whenever the selected app resolves (from apps list loading, or a URL deep link,
  // or clicking View), fetch its campaigns/leads.
  useEffect(() => {
    if (!selectedAppId || !activeApp) return;
    const pageIds = activeApp.pages?.map((p) => p.pageId) || [];
    setSearch("");
    setPage(1);
    loadCampaigns(pageIds);
    loadLeads("", 1, pageIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAppId, activeApp?.appId]);

  useEffect(() => {
    if (!selectedAppId || !activeApp) return;
    const pageIds = activeApp.pages?.map((p) => p.pageId) || [];
    const timer = setTimeout(() => {
      setPage(1);
      loadLeads(search, 1, pageIds);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    if (!selectedAppId || !activeApp) return;
    const pageIds = activeApp.pages?.map((p) => p.pageId) || [];
    loadLeads(search, page, pageIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const openDetail = (app) => {
    const url = new URL(window.location.href);
    url.searchParams.set(VIEW_PARAM, app.appId);
    window.history.pushState({}, "", url.pathname + url.search);
    setSelectedAppId(app.appId);
  };

  const closeDetail = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete(VIEW_PARAM);
    window.history.pushState({}, "", url.pathname + url.search);
    setSelectedAppId(null);
    setCampaigns([]);
    setLeads([]);
    setTotal(0);
    setSearch("");
  };

  const handleRefresh = useCallback(async () => {
    await loadStatus();
    if (selectedAppId && activeApp) {
      const pageIds = activeApp.pages?.map((p) => p.pageId) || [];
      loadCampaigns(pageIds);
      loadLeads(search, page, pageIds);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAppId, activeApp, search, page]);

  const handleSaveAndConnect = async () => {
    setFormError(null);
    if (!formData.appId || !formData.appSecret || !formData.verifyToken) {
      setFormError("App ID, App Secret and Verify Token are required.");
      return;
    }
    setFormSaving(true);
    try {
      await saveMetaApp(formData);
      const savedAppId = formData.appId;
      setShowNewConnectionForm(false);
      setFormData({ appId: "", appSecret: "", verifyToken: "", redirectUri: DEFAULT_REDIRECT_URI, appName: "" });
      const res = await getMetaAuthUrl(savedAppId);
      if (res?.data?.authUrl) window.location.href = res.data.authUrl;
    } catch (error) {
      setFormError(error.message);
      setFormSaving(false);
    }
  };

  const handleConnectApp = async (appId) => {
    setConnectingAppId(appId);
    try {
      const res = await getMetaAuthUrl(appId);
      if (res?.data?.authUrl) window.location.href = res.data.authUrl;
    } catch (error) {
      alert(error.message);
    } finally {
      setConnectingAppId(null);
    }
  };

  const handleDisconnectPage = async (pageId) => {
    if (!window.confirm("Disconnect this page? All related leads and campaigns will be deleted.")) return;
    setDisconnectingPageId(pageId);
    try {
      await disconnectMetaPage(pageId);
      await loadStatus();
      if (selectedAppId && activeApp) {
        const pageIds = activeApp.pages?.filter((p) => p.pageId !== pageId).map((p) => p.pageId) || [];
        loadCampaigns(pageIds);
        loadLeads("", 1, pageIds);
      }
    } catch (error) {
      alert(`Failed to disconnect: ${error.message}`);
    } finally {
      setDisconnectingPageId(null);
    }
  };

  const handleDeleteApp = async (appId) => {
    if (!window.confirm("Delete this Meta app? All connected pages, leads and campaigns will be deleted.")) return;
    setDeletingAppId(appId);
    try {
      await deleteMetaApp(appId);
      if (selectedAppId === appId) {
        closeDetail();
      }
      await loadStatus();
    } catch (error) {
      alert(`Failed to delete app: ${error.message}`);
    } finally {
      setDeletingAppId(null);
    }
  };

  const handleStatusChange = async (leadId, newStatus) => {
    setRowActionId(leadId);
    const previous = leads;
    setLeads((cur) => cur.map((l) => (l._id === leadId ? { ...l, status: newStatus } : l)));
    try {
      await updateLeadStatus(leadId, newStatus);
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
      await deleteLead(leadId);
      setLeads((cur) => cur.filter((l) => l._id !== leadId));
      setTotal((t) => Math.max(0, t - 1));
    } catch (error) {
      alert(`Couldn't delete lead: ${error.message}`);
    } finally {
      setRowActionId(null);
    }
  };

  const apps = metaStatus.apps || [];

  // ---------------------------------------------------------------------
  // DETAIL PAGE (shown after clicking "View" — has back arrow, no Hide)
  // ---------------------------------------------------------------------
  if (selectedAppId) {
    if (statusLoading) {
      return (
        <div className="mx-auto max-w-6xl p-6">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 size={16} className="animate-spin" />
            Loading…
          </div>
        </div>
      );
    }

    if (!activeApp) {
      // Deep-linked to an app that no longer exists / hasn't loaded
      return (
        <div className="mx-auto max-w-6xl space-y-4 p-6">
          <button
            onClick={closeDetail}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft size={16} />
            Back to Ad Leads
          </button>
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-500">
            App not found.
          </div>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-6xl space-y-8 p-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <button
              onClick={closeDetail}
              className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
            >
              <ArrowLeft size={16} />
              Back to Ad Leads
            </button>
            <h1 className="text-3xl font-bold text-slate-900">
              {activeApp.appName || activeApp.appId}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Showing campaigns and leads for {activeApp.appName || activeApp.appId}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleConnectApp(activeApp.appId)}
              disabled={connectingAppId === activeApp.appId}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {connectingAppId === activeApp.appId ? <Loader2 size={13} className="animate-spin" /> : <Link2 size={13} />}
              Connect Page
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

        {/* Pages */}
        {activeApp.pages?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {activeApp.pages.map((p) => (
              <span
                key={p.pageId}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200"
              >
                <CheckCircle2 size={12} className="text-emerald-500" />
                {p.pageName}
                <span className={`ml-1 rounded-full px-1.5 py-0.5 text-xs ring-1 ${PLATFORM_META[p.platform]?.chip}`}>
                  {p.platform}
                </span>
                <button
                  onClick={() => handleDisconnectPage(p.pageId)}
                  disabled={disconnectingPageId === p.pageId}
                  className="ml-1 rounded-full p-0.5 text-slate-400 hover:bg-red-100 hover:text-red-600 disabled:opacity-50"
                  title="Disconnect this page"
                >
                  {disconnectingPageId === p.pageId
                    ? <Loader2 size={10} className="animate-spin" />
                    : <X size={10} />}
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Campaigns */}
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
                    <td className="px-5 py-3.5 font-medium text-slate-800">{c.campaignName}</td>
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

        {/* Leads */}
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
                    <tr key={l._id || l.leadgenId} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5 font-medium text-slate-800">{l.name || "—"}</td>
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
                      <td className="px-5 py-3.5 text-slate-600">{l.campaignName || "—"}</td>
                      <td className="px-5 py-3.5 text-slate-500">{formatRelativeTime(l.createdTimeOnMeta || l.createdAt)}</td>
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
      </div>
    );
  }

  // ---------------------------------------------------------------------
  // LIST PAGE (default)
  // ---------------------------------------------------------------------
  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span>Integrations</span>
            <span>›</span>
            <span className="text-slate-600">Ad Leads</span>
          </div>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">Ad Leads</h1>
          <p className="mt-1 text-sm text-slate-500">
            Connect Meta so leads from your Facebook and Instagram ads land here automatically.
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
              <h2 className="font-semibold text-slate-900">New Meta App Connection</h2>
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
                placeholder="e.g. My Business App"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">App ID *</label>
              <input
                value={formData.appId}
                onChange={(e) => setFormData((p) => ({ ...p, appId: e.target.value }))}
                placeholder="e.g. 2202150577237059"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">App Secret *</label>
              <input
                type="password"
                value={formData.appSecret}
                onChange={(e) => setFormData((p) => ({ ...p, appSecret: e.target.value }))}
                placeholder="Enter app secret"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Verify Token *</label>
              <input
                value={formData.verifyToken}
                onChange={(e) => setFormData((p) => ({ ...p, verifyToken: e.target.value }))}
                placeholder="e.g. shreyas_one_city"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600">Redirect URI</label>
              <input
                value={formData.redirectUri}
                onChange={(e) => setFormData((p) => ({ ...p, redirectUri: e.target.value }))}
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
          <p className="font-medium text-slate-700">No Meta apps connected yet</p>
          <p className="mt-1 text-sm text-slate-500">Click "New Connection" to add your first Meta app.</p>
        </div>
      )}

      {/* Apps list */}
      {!statusLoading && !statusError && apps.map((app) => (
        <div key={app.appId} className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#1877F2] text-white">
                <FacebookIcon size={20} />
              </div>
              <div>
                <p className="font-semibold text-slate-900">{app.appName || `App: ${app.appId}`}</p>
                <p className="text-sm text-slate-500">
                  {app.pages?.length > 0
                    ? `${app.pages.length} page${app.pages.length === 1 ? "" : "s"} syncing leads`
                    : "No pages connected"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => openDetail(app)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                <Eye size={14} />
                View
              </button>
              <button
                onClick={() => handleConnectApp(app.appId)}
                disabled={connectingAppId === app.appId}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {connectingAppId === app.appId ? <Loader2 size={13} className="animate-spin" /> : <Link2 size={13} />}
                Connect Page
              </button>
              <button
                onClick={() => handleDeleteApp(app.appId)}
                disabled={deletingAppId === app.appId}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
              >
                {deletingAppId === app.appId ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                Delete App
              </button>
            </div>
          </div>

          {/* Pages — always visible */}
          {app.pages?.length > 0 && (
            <div className="border-t border-slate-100 px-5 py-3 bg-slate-50/50">
              <div className="flex flex-wrap gap-2">
                {app.pages.map((p) => (
                  <span
                    key={p.pageId}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200"
                  >
                    <CheckCircle2 size={12} className="text-emerald-500" />
                    {p.pageName}
                    <span className={`ml-1 rounded-full px-1.5 py-0.5 text-xs ring-1 ${PLATFORM_META[p.platform]?.chip}`}>
                      {p.platform}
                    </span>
                    <button
                      onClick={() => handleDisconnectPage(p.pageId)}
                      disabled={disconnectingPageId === p.pageId}
                      className="ml-1 rounded-full p-0.5 text-slate-400 hover:bg-red-100 hover:text-red-600 disabled:opacity-50"
                      title="Disconnect this page"
                    >
                      {disconnectingPageId === p.pageId
                        ? <Loader2 size={10} className="animate-spin" />
                        : <X size={10} />}
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}