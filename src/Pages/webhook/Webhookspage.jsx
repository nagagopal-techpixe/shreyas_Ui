import { useState } from "react";
import { Download, Upload } from "lucide-react";
import AdLeadsURLGenerator from "./AdLeadsURLGenerator";
import OutboundWebhooks from "./OutboundWebhooks";

const TABS = [
  {
    id: "get",
    label: "GET",
    sublabel: "Fetch Leads",
    description: "Generate a shareable URL to pull leads from any platform.",
    icon: Download,
  },
  {
    id: "post",
    label: "POST",
    sublabel: "Send Events",
    description: "Register endpoints to receive lead events in real time.",
    icon: Upload,
  },
];

const WebhooksPage = () => {
  const [activeTab, setActiveTab] = useState("get");

  return (
    <div className="min-h-screen bg-[#F6F1E8]">
      <div className="mx-auto max-w-5xl px-6 py-8">

        {/* Page header */}
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C89B3C]">
            Shreyas One City
          </p>
          <h1 className="mt-1 text-3xl font-bold text-[#0C1B3A]">Webhooks</h1>
        </div>

        {/* Tab switcher */}
        <div className="mb-8 grid grid-cols-2 gap-4">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-4 rounded-2xl border p-5 text-left transition ${
                  active
                    ? "border-[#0C1B3A] bg-[#0C1B3A] shadow-md"
                    : "border-[#E8E0D2] bg-white hover:border-[#0C1B3A]/30 hover:bg-white/80"
                }`}
              >
                {/* Method badge */}
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-black ${
                    active
                      ? tab.id === "get"
                        ? "bg-green-400 text-green-900"
                        : "bg-blue-400 text-blue-900"
                      : tab.id === "get"
                      ? "bg-green-100 text-green-700"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {tab.label}
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-base font-bold ${
                      active ? "text-white" : "text-[#0C1B3A]"
                    }`}
                  >
                    {tab.sublabel}
                  </p>
                  <p
                    className={`mt-0.5 text-xs ${
                      active ? "text-white/60" : "text-slate-500"
                    }`}
                  >
                    {tab.description}
                  </p>
                </div>

                {/* Active indicator */}
                {active && (
                  <Icon size={18} className="shrink-0 text-white/40" />
                )}
              </button>
            );
          })}
        </div>

        {/* Divider with active tab label */}
        <div className="mb-6 flex items-center gap-3">
          <span
            className={`rounded-lg px-2.5 py-1 font-mono text-xs font-black ${
              activeTab === "get"
                ? "bg-green-100 text-green-700"
                : "bg-blue-100 text-blue-700"
            }`}
          >
            {activeTab.toUpperCase()}
          </span>
          <p className="text-sm font-semibold text-[#0C1B3A]">
            {activeTab === "get"
              ? "Generate a URL to fetch leads"
              : "Register a URL to receive lead events"}
          </p>
          <div className="flex-1 border-t border-[#E8E0D2]" />
        </div>

        {/* Tab content */}
        {activeTab === "get" ? <AdLeadsURLGenerator /> : <OutboundWebhooks />}
      </div>
    </div>
  );
};

export default WebhooksPage;