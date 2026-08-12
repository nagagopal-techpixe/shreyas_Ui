import React, { Suspense, useEffect, useMemo, useState } from "react";
import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  matchPath,
} from "react-router-dom";
import { appRoutes, getAllowedRoutes } from "../routes/routesConfig";
import { STORAGE_KEYS, clearAuthStorage } from "../constants/storageKeys";

import {
  LayoutDashboard,
  Users,
  Briefcase,
  Phone,
  Search,
  LogOut,
  Map,
  ClipboardList,
  CalendarDays,
  BarChart3,
  ShieldCheck,
  KeyRound,
  UserRoundCheck,
  FileDown,
  X,
  Menu,
  Boxes,
  ChevronDown,
  ChevronRight,
  Megaphone,
} from "lucide-react";

import logo from "../assets/logo.png";

const COMMUNICATION_ROUTE_NAMES = [
  "Call Settings",
  "SMS Settings",
  "WhatsApp Settings",
  "Email Settings",
];

const HIDDEN_ROUTE_NAMES = ["Call Follow-ups", "Follow Ups"];

const GATEWAY_ROUTES = [
  {
    key: "email-gateway",
    name: "Email Gateways",
    path: "gateway/email",
  },
  {
    key: "sms-api-gateway",
    name: "SMS API Gateway",
    path: "gateway/sms/api",
  },
  {
    key: "whatsapp-cloud-api",
    name: "WhatsApp Cloud APIs",
    path: "gateway/whatsapp/cloud/api",
  },
  {
    key: "agent-call-gateway",
    name: "Vobiz SIP Trunks",
    path: "gateway/agentcall",
  },
];

const iconMap = {
  "Admin Dashboard": LayoutDashboard,
  "Plot Management": Map,
  "Lead Management": ClipboardList,
  "Site Visits": CalendarDays,
  Reports: BarChart3,
  "Role Access": ShieldCheck,
  "All Enquiries": ClipboardList,
  "Job Roles": Briefcase,
  "Registered User List": Users,
  "Follow Ups": Phone,
  "Call Follow-ups": Phone,
  "Contact List": Phone,
  Customers: UserRoundCheck,
  "Brochure Downloads": FileDown,
  "Job Role Master": KeyRound,
  Gateway: Boxes,
  "Messaging Gateways": Boxes,
  "Email Gateways": Boxes,
  "SMS API Gateway": Boxes,
  "WhatsApp Cloud APIs": Boxes,
  "Vobiz SIP Trunks": Phone,
  "Meta Ad Leads": Megaphone,
  "Google Ads Leads": Megaphone,
};

const normalizeText = (value = "") => {
  return String(value).trim().toLowerCase();
};

const isCommunicationRoute = (route) => {
  const name = normalizeText(route.name);
  const accessName = normalizeText(route.accessName);

  return COMMUNICATION_ROUTE_NAMES.some((item) => {
    const normalizedItem = normalizeText(item);
    return name === normalizedItem || accessName === normalizedItem;
  });
};

const isHiddenRoute = (route) => {
  const name = normalizeText(route.name);
  const accessName = normalizeText(route.accessName);

  return HIDDEN_ROUTE_NAMES.some((item) => {
    const normalizedItem = normalizeText(item);
    return name === normalizedItem || accessName === normalizedItem;
  });
};

const getRoutePath = (route) => {
  return route.path === "" ? "/dashboard" : `/dashboard/${route.path}`;
};

const isRouteMatched = (route, pathname) => {
  return Boolean(
    matchPath(
      {
        path: getRoutePath(route),
        end: true,
      },
      pathname,
    ),
  );
};

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [gatewayOpen, setGatewayOpen] = useState(false);
  const [adsOpen, setAdsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const adminName =
    localStorage.getItem(STORAGE_KEYS.ADMIN_NAME) || "Shreyas Admin";

  const adminRole =
    localStorage.getItem(STORAGE_KEYS.ADMIN_ROLE) || "Super Admin";

  const allowedRoutes = useMemo(() => getAllowedRoutes(), []);

  const ADS_ROUTES = useMemo(() => {
    return allowedRoutes.filter((route) => route.group === "Ads");
  }, [allowedRoutes]);

  const sidebarItems = useMemo(() => {
    const filteredRoutes = allowedRoutes.filter(
      (route) =>
        !route.hideInSidebar &&
        !isCommunicationRoute(route) &&
        !isHiddenRoute(route) &&
        route.group !== "Ads",
    );
    const leadAutomationIndex = filteredRoutes.findIndex(
      (route) => route.name === "Lead Automation",
    );

    if (leadAutomationIndex !== -1) {
      const beforeLeadAutomation = filteredRoutes.slice(0, leadAutomationIndex);
      const afterLeadAutomation = filteredRoutes.slice(leadAutomationIndex);

      return {
        beforeLeadAutomation: beforeLeadAutomation.map((route) => ({
          type: "route",
          route,
        })),
        afterLeadAutomation: afterLeadAutomation.map((route) => ({
          type: "route",
          route,
        })),
      };
    }
    const isAdsActive = useMemo(() => {
  return (
    location.pathname.startsWith("/dashboard/ad-leads") ||
    location.pathname.startsWith("/dashboard/google-ads-leads") ||
    location.pathname.startsWith("/dashboard/outbound-webhooks")
  );
}, [location.pathname]);
    return {
      beforeLeadAutomation: filteredRoutes.map((route) => ({
        type: "route",
        route,
      })),
      afterLeadAutomation: [],
    };
  }, [allowedRoutes]);

  const canViewFollowUps = useMemo(() => {
    return allowedRoutes.some((route) => {
      const name = normalizeText(route.name);
      const accessName = normalizeText(route.accessName);

      return (
        name === "follow ups" ||
        name === "call follow-ups" ||
        accessName === "follow ups" ||
        accessName === "call follow-ups"
      );
    });
  }, [allowedRoutes]);

  const isGatewayActive = useMemo(() => {
    return location.pathname.startsWith("/dashboard/gateway");
  }, [location.pathname]);

  const isAdsActive = useMemo(() => {
    return (
      location.pathname.startsWith("/dashboard/ad-leads") ||
      location.pathname.startsWith("/dashboard/google-ads-leads")
    );
  }, [location.pathname]);

  const adminInitial = useMemo(() => {
    return adminName.charAt(0).toUpperCase();
  }, [adminName]);

  const pageTitle = useMemo(() => {
    if (location.pathname.startsWith("/dashboard/gateway")) {
      return "Messaging Gateways";
    }

    const currentRoute = appRoutes.find((route) => {
      return isRouteMatched(route, location.pathname);
    });

    return currentRoute?.name || "Admin Dashboard";
  }, [location.pathname]);

  const searchResults = useMemo(() => {
    const keyword = normalizeText(searchText);

    if (!keyword) {
      return [];
    }

    const searchableRoutes = [...allowedRoutes, ...GATEWAY_ROUTES].filter(
      (route) => !isHiddenRoute(route),
    );

    return searchableRoutes.filter((route) => {
      const name = normalizeText(route.name);
      const accessName = normalizeText(route.accessName);

      return name.includes(keyword) || accessName.includes(keyword);
    });
  }, [searchText, allowedRoutes]);

  const handleSearchChange = (event) => {
    setSearchText(event.target.value);
    setShowSearchResults(true);
  };

  const handleSearchRouteClick = (route) => {
    navigate(getRoutePath(route));
    setSearchText("");
    setShowSearchResults(false);
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "Enter" && searchResults.length > 0) {
      handleSearchRouteClick(searchResults[0]);
    }

    if (event.key === "Escape") {
      setSearchText("");
      setShowSearchResults(false);
    }
  };

  useEffect(() => {
    if (isGatewayActive) {
      setGatewayOpen(true);
    }
  }, [isGatewayActive]);

  useEffect(() => {
    if (isAdsActive) {
      setAdsOpen(true);
    }
  }, [isAdsActive]);

  const handleLogout = () => {
    clearAuthStorage();
    navigate("/login", { replace: true });
  };

  const renderRouteLink = (route) => {
    const Icon = iconMap[route.name] || LayoutDashboard;

    return (
      <NavLink
        key={route.key || route.path || route.name}
        to={getRoutePath(route)}
        end={route.path === ""}
        title={collapsed ? route.name : ""}
        className={({ isActive }) =>
          `group flex items-center rounded-2xl transition-all duration-200 ${
            collapsed ? "justify-center px-3 py-3" : "gap-3 px-3.5 py-3"
          } ${
            isActive
              ? "bg-[#C89B3C] text-[#0C1B3A] shadow-md"
              : "text-slate-200 hover:bg-white/10 hover:text-white"
          }`
        }
      >
        <span className="relative inline-flex">
          <Icon size={18} strokeWidth={2.2} />

          {collapsed &&
            route.name === "Call Follow-ups" &&
            todayReminderCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                {todayReminderCount > 9 ? "9+" : todayReminderCount}
              </span>
            )}
        </span>

        {!collapsed && (
          <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <span className="truncate text-[14px] font-semibold">
              {route.name}
            </span>

            {route.name === "Call Follow-ups" && todayReminderCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white">
                {todayReminderCount > 99 ? "99+" : todayReminderCount}
              </span>
            )}
          </span>
        )}
      </NavLink>
    );
  };

  const renderAdsGroup = () => {
    if (ADS_ROUTES.length === 0) {
      return null;
    }

    if (collapsed) {
      return (
        <div key="ads-collapsed" className="space-y-1">
          <button
            type="button"
            onClick={() => setAdsOpen((prev) => !prev)}
            title="Ads"
            className={`flex w-full items-center justify-center rounded-2xl px-3 py-3 transition-all duration-200 ${
              isAdsActive
                ? "bg-[#C89B3C] text-[#0C1B3A]"
                : "text-slate-200 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Megaphone size={18} strokeWidth={2.2} />
          </button>

          {adsOpen && (
            <div className="space-y-1">
              {ADS_ROUTES.map((route) => renderRouteLink(route))}
            </div>
          )}
        </div>
      );
    }

    return (
      <div key="ads" className="space-y-1">
        <button
          type="button"
          onClick={() => setAdsOpen((prev) => !prev)}
          className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left transition-all duration-200 ${
            isAdsActive
              ? "bg-white/15 text-white"
              : "text-slate-200 hover:bg-white/10 hover:text-white"
          }`}
        >
          <Megaphone size={18} strokeWidth={2.2} />

          <span className="min-w-0 flex-1 truncate text-[14px] font-bold">
            Ads
          </span>

          {adsOpen ? (
            <ChevronDown size={16} strokeWidth={2.4} />
          ) : (
            <ChevronRight size={16} strokeWidth={2.4} />
          )}
        </button>

        {adsOpen && (
          <div className="ml-5 space-y-1 border-l border-white/10 pl-3">
            {ADS_ROUTES.map((route) => renderRouteLink(route))}
          </div>
        )}
      </div>
    );
  };

  const renderGatewayGroup = () => {
    if (collapsed) {
      return (
        <div key="gateway-collapsed" className="space-y-1">
          <button
            type="button"
            onClick={() => setGatewayOpen((prev) => !prev)}
            title="Gateway"
            className={`flex w-full items-center justify-center rounded-2xl px-3 py-3 transition-all duration-200 ${
              isGatewayActive
                ? "bg-[#C89B3C] text-[#0C1B3A]"
                : "text-slate-200 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Boxes size={18} strokeWidth={2.2} />
          </button>

          {gatewayOpen && (
            <div className="space-y-1">
              {GATEWAY_ROUTES.map((route) => renderRouteLink(route))}
            </div>
          )}
        </div>
      );
    }

    return (
      <div key="gateway" className="space-y-1">
        <button
          type="button"
          onClick={() => setGatewayOpen((prev) => !prev)}
          className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left transition-all duration-200 ${
            isGatewayActive
              ? "bg-white/15 text-white"
              : "text-slate-200 hover:bg-white/10 hover:text-white"
          }`}
        >
          <Boxes size={18} strokeWidth={2.2} />

          <span className="min-w-0 flex-1 truncate text-[14px] font-bold">
            Gateway
          </span>

          {gatewayOpen ? (
            <ChevronDown size={16} strokeWidth={2.4} />
          ) : (
            <ChevronRight size={16} strokeWidth={2.4} />
          )}
        </button>

        {gatewayOpen && (
          <div className="ml-5 space-y-1 border-l border-white/10 pl-3">
            {GATEWAY_ROUTES.map((route) => renderRouteLink(route))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F6F1E8]">
      <aside
        className={`fixed left-0 top-0 z-[80] flex h-screen flex-col border-r border-white/10 bg-gradient-to-b from-[#081225] via-[#0C1B3A] to-[#09162F] text-white shadow-2xl transition-all duration-300 ${
          collapsed ? "w-[88px] px-3 py-4" : "w-[252px] px-4 py-4"
        }`}
      >
        <div
          className={`mb-6 flex items-center ${
            collapsed ? "justify-center" : "justify-between gap-3"
          }`}
        >
          {!collapsed ? (
            <div className="flex min-w-0 items-center gap-3 overflow-hidden">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-2 shadow-inner">
                <img
                  src={logo}
                  alt="Shreyas One City Logo"
                  className="h-9 w-auto object-contain"
                />
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-[12px] font-bold leading-none text-white">
                  Shreyas One City
                </h2>
                <p className="mt-1 truncate text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C89B3C]">
                  Plot Sales
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-2 shadow-inner">
                <img
                  src={logo}
                  alt="Shreyas One City Logo"
                  className="h-8 w-auto object-contain"
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`group flex shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#0B162D] text-slate-300 shadow-[0_8px_20px_rgba(0,0,0,0.28)] transition-all duration-300 hover:border-[#C89B3C]/60 hover:bg-[#111F3B] hover:text-[#C89B3C] active:scale-95 ${
              collapsed
                ? "absolute left-1/2 top-[78px] h-9 w-9 -translate-x-1/2"
                : "h-9 w-9"
            }`}
          >
            <Menu size={19} strokeWidth={2.4} />
          </button>
        </div>

        {collapsed && <div className="mb-8" />}

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {sidebarItems.beforeLeadAutomation.map((item) => {
            if (item.type === "route") {
              return renderRouteLink(item.route);
            }
            return null;
          })}

          {renderAdsGroup()}

          {renderGatewayGroup()}

          {sidebarItems.afterLeadAutomation.map((item) => {
            if (item.type === "route") {
              return renderRouteLink(item.route);
            }
            return null;
          })}
        </nav>

        <div className="mt-4 border-t border-white/10 pt-4">
          {!collapsed ? (
            <div className="mb-3 rounded-[22px] bg-white/5 p-3 ring-1 ring-white/10">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D4A63A] text-sm font-bold text-[#0C1B3A]">
                  {adminInitial}
                </span>

                <div className="min-w-0">
                  <h4 className="truncate text-[13px] font-semibold text-white">
                    {adminName}
                  </h4>
                  <p className="text-[11px] text-white/60">{adminRole}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-3 flex justify-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D4A63A] text-sm font-bold text-[#0C1B3A]">
                {adminInitial}
              </span>
            </div>
          )}

          <button
            onClick={handleLogout}
            title={collapsed ? "Logout" : ""}
            className={`flex w-full items-center rounded-2xl text-slate-200 transition hover:bg-red-500/10 hover:text-red-300 ${
              collapsed ? "justify-center px-3 py-3" : "gap-3 px-3.5 py-3"
            }`}
          >
            <LogOut size={18} strokeWidth={2.2} />
            {!collapsed && (
              <span className="text-[14px] font-semibold">Logout</span>
            )}
          </button>
        </div>
      </aside>

      <div
        className={`min-h-screen transition-all duration-300 ${
          collapsed ? "ml-[88px]" : "ml-[252px]"
        }`}
      >
        <header className="border-b border-[#E8E0D2] bg-[#F6F1E8] px-4 py-4 md:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C89B3C]">
                Shreyas One City
              </p>
              <h1 className="mt-1 text-[30px] font-bold leading-tight text-[#0C1B3A]">
                {pageTitle}
              </h1>
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative min-w-[280px]">
                <div className="flex items-center gap-3 rounded-2xl border border-[#E8E0D2] bg-[#F7F2EA] px-4 py-3">
                  <Search size={18} className="text-slate-400" />

                  <input
                    type="text"
                    value={searchText}
                    onChange={handleSearchChange}
                    onFocus={() => setShowSearchResults(true)}
                    onKeyDown={handleSearchKeyDown}
                    placeholder="Search modules..."
                    className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />

                  {searchText && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchText("");
                        setShowSearchResults(false);
                      }}
                      className="text-slate-400 transition hover:text-red-500"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                {showSearchResults && searchText && (
                  <div className="absolute right-0 top-[58px] z-[100] w-full overflow-hidden rounded-2xl border border-[#E8E0D2] bg-white shadow-xl">
                    {searchResults.length > 0 ? (
                      searchResults.map((route) => {
                        const Icon = iconMap[route.name] || LayoutDashboard;

                        return (
                          <button
                            key={route.key || route.path || route.name}
                            type="button"
                            onClick={() => handleSearchRouteClick(route)}
                            className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-[#F6F1E8]"
                          >
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F6F1E8] text-[#C89B3C]">
                              <Icon size={17} />
                            </span>

                            <span>
                              <span className="block text-sm font-bold text-[#0C1B3A]">
                                {route.name}
                              </span>
                              <span className="block text-xs text-slate-400">
                                Go to {route.name}
                              </span>
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <div className="px-4 py-4 text-sm font-medium text-slate-500">
                        No module found for "{searchText}"
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#E8E0D2] bg-white px-3 py-2 shadow-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0C1B3A] text-sm font-bold text-white">
                  {adminInitial}
                </span>

                <div>
                  <h4 className="text-sm font-semibold text-[#0C1B3A]">
                    {adminName}
                  </h4>
                  <p className="text-xs text-slate-500">{adminRole}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-89px)] bg-[#F6F1E8] p-4 md:p-6">
          <Suspense
            fallback={
              <div className="flex min-h-[420px] items-center justify-center">
                <div className="rounded-[2rem] border border-[#E7E2D8] bg-white px-8 py-6 text-center shadow-sm">
                  <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#0C1B3A]" />
                  <p className="text-sm font-bold text-[#0C1B3A]">
                    Loading page...
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-400">
                    Please wait
                  </p>
                </div>
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;