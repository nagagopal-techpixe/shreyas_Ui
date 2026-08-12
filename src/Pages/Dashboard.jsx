import React, { useEffect, useMemo, useState } from "react";
import usePagePermission from "../hooks/usePagePermission";

import {
  Map,
  ClipboardList,
  CalendarDays,
  Briefcase,
  Bell,
  Home,
  BarChart3,
  Activity,
  Users,
  TrendingUp,
  Target,
  CheckCircle2,
  Clock3,
  Building2,
} from "lucide-react";

import { getDashboardSummary } from "../api/dashboardApi";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart as RePieChart,
  Pie,
  Cell,
} from "recharts";

const Dashboard = () => {
  const { canView } = usePagePermission("Admin Dashboard");

  const [summary, setSummary] = useState({
    totalPlots: 0,
    availablePlots: 0,
    soldPlots: 0,
    reservedPlots: 0,

    totalCustomers: 0,

    totalSiteVisits: 0,
    scheduledSiteVisits: 0,
    completedSiteVisits: 0,
    visitedCustomers: 0,

    totalEnquiries: 0,
    totalRoles: 0,
    totalRoleUsers: 0,

    totalRegisteredUsers: 0,
    totalLeads: 0,
    websiteLeads: 0,
    contactLeads: 0,
  });

  const [recentCustomers, setRecentCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardSummary = async () => {
    try {
      setLoading(true);

      const response = await getDashboardSummary();
      const result = response?.data || response || {};
      const data = result.dashboardStats || result.summary || {};

      setRecentCustomers(result.recentCustomers || []);

      setSummary({
        totalPlots: data.totalPlots || data.plots?.total || 0,
        availablePlots: data.availablePlots || data.plots?.available || 0,
        soldPlots: data.soldPlots || data.plots?.sold || 0,
        reservedPlots: data.reservedPlots || data.plots?.reserved || 0,

        totalCustomers: data.totalCustomers || data.customers?.total || 0,

        totalSiteVisits:
          data.totalSiteVisits ||
          data.totalVisits ||
          data.siteVisits?.total ||
          0,

        scheduledSiteVisits:
          data.scheduledSiteVisits || data.siteVisits?.scheduled || 0,

        completedSiteVisits:
          data.completedSiteVisits ||
          data.visitedCustomers ||
          data.siteVisits?.completed ||
          0,

        visitedCustomers:
          data.visitedCustomers ||
          data.completedSiteVisits ||
          data.siteVisits?.completed ||
          0,

        totalEnquiries: data.totalEnquiries || data.enquiries?.total || 0,

        totalRegisteredUsers:
          data.totalRegisteredUsers || data.users?.total || 0,

        totalLeads:
          data.totalLeads ||
          data.leads?.total ||
          (data.totalRegisteredUsers || data.users?.total || 0) +
            (data.totalEnquiries || data.enquiries?.total || 0),

        websiteLeads:
          data.websiteLeads ||
          data.leads?.website ||
          data.totalRegisteredUsers ||
          data.users?.total ||
          0,

        contactLeads:
          data.contactLeads ||
          data.leads?.contact ||
          data.totalEnquiries ||
          data.enquiries?.total ||
          0,

        totalRoles: data.totalRoles || data.roles?.totalRoles || 0,
        totalRoleUsers: data.totalRoleUsers || data.roles?.totalRoleUsers || 0,
      });
    } catch (error) {
      console.error("Dashboard summary fetch failed:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!canView) {
      setLoading(false);
      return;
    }

    fetchDashboardSummary();
  }, [canView]);

  const getPercent = (value, total) => {
    if (!total || total <= 0) return 0;
    return Math.round((value / total) * 100);
  };

  const availablePercent = getPercent(
    summary.availablePlots,
    summary.totalPlots,
  );

  const soldPercent = getPercent(summary.soldPlots, summary.totalPlots);

  const reservedPercent = getPercent(
    summary.reservedPlots,
    summary.totalPlots,
  );

  const visitCompletionPercent = getPercent(
    summary.visitedCustomers,
    summary.totalSiteVisits,
  );

  const bookingConversionPercent = getPercent(
    summary.totalCustomers,
    summary.visitedCustomers,
  );

  const businessCards = [
    {
      id: 1,
      title: "Total Project Plots",
      value: summary.totalPlots,
      subtitle: "Complete plot inventory",
      icon: Map,
    },
    {
      id: 2,
      title: "Available Inventory",
      value: summary.availablePlots,
      subtitle: `${availablePercent}% plots still available`,
      icon: Building2,
    },
    {
      id: 3,
      title: "Reserved Plots",
      value: summary.reservedPlots,
      subtitle: `${reservedPercent}% plots under pending payment`,
      icon: Clock3,
    },
    {
      id: 4,
      title: "Sold Plots",
      value: summary.soldPlots,
      subtitle: `${soldPercent}% plots fully paid`,
      icon: Home,
    },
    {
      id: 5,
      title: "Customer Bookings",
      value: summary.totalCustomers,
      subtitle: "Completed + pending bookings",
      icon: CheckCircle2,
    },
  ];

  const leadCards = [
    {
      id: 1,
      title: "Total Leads",
      value: summary.totalLeads,
      subtitle: "Website + contact enquiries",
      icon: Users,
    },
    {
      id: 2,
      title: "Website Leads",
      value: summary.websiteLeads,
      subtitle: "Landing page registrations",
      icon: ClipboardList,
    },
    {
      id: 3,
      title: "Contact Enquiries",
      value: summary.contactLeads,
      subtitle: "Direct enquiry forms",
      icon: Bell,
    },
  ];

  const visitCards = [
    {
      id: 1,
      title: "Total Visit Bookings",
      value: summary.totalSiteVisits,
      subtitle: "All scheduled visit records",
      icon: CalendarDays,
    },
    {
      id: 2,
      title: "Pending Site Visits",
      value: summary.scheduledSiteVisits,
      subtitle: "Customers yet to visit",
      icon: Clock3,
    },
    {
      id: 3,
      title: "Visited Customers",
      value: summary.visitedCustomers,
      subtitle: `${visitCompletionPercent}% visits completed`,
      icon: CheckCircle2,
    },
    {
      id: 4,
      title: "Booking Conversion",
      value: `${bookingConversionPercent}%`,
      subtitle: `${summary.totalCustomers} bookings from ${summary.visitedCustomers} visits`,
      icon: Target,
    },
  ];

  const roleCards = [
    {
      id: 1,
      title: "Job Roles",
      value: summary.totalRoles,
      subtitle: "Total roles configured",
      icon: Briefcase,
    },
    {
      id: 2,
      title: "Role Users",
      value: summary.totalRoleUsers,
      subtitle: "Employees with dashboard access",
      icon: Users,
    },
  ];

  const performanceCards = [
    {
      id: 1,
      label: "Available Inventory",
      value: `${availablePercent}%`,
      detail: `${summary.availablePlots} of ${summary.totalPlots} plots available`,
    },
    {
      id: 2,
      label: "Sold Plot Ratio",
      value: `${soldPercent}%`,
      detail: `${summary.soldPlots} of ${summary.totalPlots} plots sold`,
    },
    {
      id: 3,
      label: "Visit Completion",
      value: `${visitCompletionPercent}%`,
      detail: `${summary.visitedCustomers} of ${summary.totalSiteVisits} visits completed`,
    },
    {
      id: 4,
      label: "Booking Conversion",
      value: `${bookingConversionPercent}%`,
      detail: `${summary.totalCustomers} bookings from visited customers`,
    },
  ];

  const salesFunnelData = [
    { name: "Total Leads", value: summary.totalLeads },
    { name: "Visit Bookings", value: summary.totalSiteVisits },
    { name: "Visited Customers", value: summary.visitedCustomers },
    { name: "Bookings", value: summary.totalCustomers },
  ];

  const leadSourceChartData = [
    {
      name: "Website Leads",
      value: summary.websiteLeads || 0,
    },
    {
      name: "Contact Enquiries",
      value: summary.contactLeads || 0,
    },
  ];

  const inventoryPieData = [
    { name: "Available", value: summary.availablePlots },
    { name: "Reserved", value: summary.reservedPlots },
    { name: "Sold", value: summary.soldPlots },
  ];

  const pieColors = ["#22c55e", "#f59e0b", "#ef4444"];

  const chartTooltipStyle = {
    borderRadius: "16px",
    border: "1px solid #E7E2D8",
    backgroundColor: "#ffffff",
  };

  const renderCard = (item) => {
    const Icon = item.icon;

    return (
      <div
        key={item.id}
        className="group rounded-[2rem] border border-[#C89B3C]/15 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-500">{item.title}</p>

            <h3 className="mt-3 text-3xl font-bold text-[#0C1B3A]">
              {item.value}
            </h3>

            <p className="mt-2 text-sm text-slate-500">{item.subtitle}</p>
          </div>

          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#C89B3C]/10 text-[#C89B3C] transition group-hover:bg-[#0C1B3A] group-hover:text-white">
            <Icon size={22} />
          </div>
        </div>

        <div className="mt-5 h-1 w-16 rounded-full bg-[#C89B3C]/70 transition-all duration-300 group-hover:w-24" />
      </div>
    );
  };

  if (!canView) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-slate-600 shadow-sm">
        You don't have permission to view dashboard.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] bg-gradient-to-r from-[#0C1B3A] via-[#10264F] to-[#0C1B3A] p-8 text-white shadow-xl">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#C89B3C]">
              Shreyas One City
            </p>

            <h2 className="mt-3 text-4xl font-bold tracking-tight">
              Business Performance Dashboard
            </h2>

            <p className="mt-3 max-w-4xl text-base text-white/75">
              Track plot inventory, lead pipeline, site visits, customer
              bookings, and sales conversion from one business view.
            </p>
          </div>

          <div className="rounded-3xl bg-white/10 px-6 py-4 backdrop-blur">
            <p className="text-sm text-white/70">Overall Booking Conversion</p>
            <h3 className="mt-1 text-3xl font-bold text-white">
              {bookingConversionPercent}%
            </h3>
          </div>
        </div>
      </div>

      {loading && (
        <div className="rounded-2xl bg-white p-5 text-sm font-semibold text-slate-500 shadow-sm">
          Loading dashboard data...
        </div>
      )}

      <section className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-[#0C1B3A]">
            Project Sales Summary
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Main business numbers for plot sales and bookings.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
          {businessCards.map(renderCard)}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-[#0C1B3A]">Lead Pipeline</h3>
          <p className="mt-1 text-sm text-slate-500">
            Website registrations and direct enquiry leads.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {leadCards.map(renderCard)}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-[#0C1B3A]">
            Site Visit Pipeline
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Separate pending visits from customers who already visited.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {visitCards.map(renderCard)}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-[#0C1B3A]">Roles & Access</h3>
          <p className="mt-1 text-sm text-slate-500">
            Job roles and employee access configured in the system.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-2">
          {roleCards.map(renderCard)}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-4">
        {performanceCards.map((item) => (
          <div
            key={item.id}
            className="rounded-[2rem] border border-[#E7E2D8] bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-slate-500">
                {item.label}
              </p>
              <TrendingUp size={20} className="text-[#C89B3C]" />
            </div>

            <h3 className="mt-3 text-3xl font-bold text-[#0C1B3A]">
              {item.value}
            </h3>

            <p className="mt-2 text-sm text-slate-500">{item.detail}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-7 shadow-sm">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold text-[#0C1B3A]">
                Sales Funnel
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Leads to visits to bookings conversion flow.
              </p>
            </div>
            <Activity className="text-[#0C1B3A]" size={24} />
          </div>

          <div className="h-[280px] min-h-[280px] w-full min-w-0">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={salesFunnelData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEE6D8" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#475569", fontSize: 12 }}
                />
                <YAxis tick={{ fill: "#475569", fontSize: 12 }} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Bar dataKey="value" radius={[10, 10, 0, 0]} fill="#0C1B3A" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-7 shadow-sm">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold text-[#0C1B3A]">
                Lead Source Analytics
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Website registrations vs contact enquiries.
              </p>
            </div>
            <BarChart3 className="text-[#C89B3C]" size={24} />
          </div>

          <div className="h-[280px] min-h-[280px] w-full min-w-0">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={leadSourceChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEE6D8" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#475569", fontSize: 12 }}
                />
                <YAxis tick={{ fill: "#475569", fontSize: 12 }} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Bar dataKey="value" radius={[10, 10, 0, 0]} fill="#C89B3C" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-7 shadow-sm">
          <h3 className="text-2xl font-bold text-[#0C1B3A]">
            Inventory Distribution
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Available, reserved, and sold plot distribution.
          </p>

          <div className="h-[280px] min-h-[280px] w-full min-w-0">
            <ResponsiveContainer width="100%" height={280}>
              <RePieChart>
                <Tooltip contentStyle={chartTooltipStyle} />
                <Pie
                  data={inventoryPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={55}
                  paddingAngle={3}
                >
                  {inventoryPieData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={pieColors[index % pieColors.length]}
                    />
                  ))}
                </Pie>
              </RePieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-7 shadow-sm">
          <h3 className="text-2xl font-bold text-[#0C1B3A]">
            Business Action Summary
          </h3>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between rounded-2xl bg-emerald-50 px-4 py-3">
              <span className="text-sm font-medium text-slate-700">
                Customers already visited
              </span>
              <span className="text-lg font-bold text-emerald-600">
                {summary.visitedCustomers}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-amber-50 px-4 py-3">
              <span className="text-sm font-medium text-slate-700">
                Pending site visits
              </span>
              <span className="text-lg font-bold text-amber-600">
                {summary.scheduledSiteVisits}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-sky-50 px-4 py-3">
              <span className="text-sm font-medium text-slate-700">
                Total leads
              </span>
              <span className="text-lg font-bold text-sky-600">
                {summary.totalLeads}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-[#F8F5EF] px-4 py-3">
              <span className="text-sm font-medium text-slate-700">
                Job roles configured
              </span>
              <span className="text-lg font-bold text-[#0C1B3A]">
                {summary.totalRoles} roles / {summary.totalRoleUsers} users
              </span>
            </div>
          </div>
        </div>
      </div>

      {recentCustomers.length > 0 && (
        <div className="rounded-[2rem] border border-[#E7E2D8] bg-white p-7 shadow-sm">
          <h3 className="text-2xl font-bold text-[#0C1B3A]">
            Recent Customers
          </h3>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="px-3 py-3">Name</th>
                  <th className="px-3 py-3">Phone</th>
                  <th className="px-3 py-3">Plot</th>
                  <th className="px-3 py-3">Payment</th>
                </tr>
              </thead>

              <tbody>
                {recentCustomers.map((customer) => (
                  <tr
                    key={customer._id || customer.id || customer.phone}
                    className="border-b border-slate-100"
                  >
                    <td className="px-3 py-3 font-semibold text-[#0C1B3A]">
                      {customer.name || "-"}
                    </td>
                    <td className="px-3 py-3 text-slate-600">
                      {customer.phone || "-"}
                    </td>
                    <td className="px-3 py-3 text-slate-600">
                      {customer.bookedPlot || customer.plotSize || "-"}
                    </td>
                    <td className="px-3 py-3 text-slate-600">
                      {customer.paymentStatus || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;