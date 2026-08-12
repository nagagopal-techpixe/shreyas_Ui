import { useState } from "react";
import { Copy, Check, Link2, ChevronRight } from "lucide-react";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

const PLATFORMS = [
  {
    id: "meta",
    label: "Meta Ads",
    description: "Facebook & Instagram leads",
    subPlatforms: [
      {
        id: "facebook",
        label: "Facebook",
        icon: (
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
            <rect width="24" height="24" rx="6" fill="#1877F2" />
            <path
              d="M16.5 12C16.5 9.515 14.485 7.5 12 7.5C9.515 7.5 7.5 9.515 7.5 12C7.5 14.43 9.13 16.447 11.344 16.815V13.418H10.094V12H11.344V10.86C11.344 9.563 12.103 8.844 13.286 8.844C13.851 8.844 14.438 8.944 14.438 8.944V10.218H13.789C13.013 10.218 12.797 10.715 12.797 11.223V12H14.375L14.128 13.418H12.797V16.815C15.011 16.447 16.5 14.43 16.5 12Z"
              fill="white"
            />
          </svg>
        ),
      },
      {
        id: "instagram",
        label: "Instagram",
        icon: (
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
            <rect width="24" height="24" rx="6" fill="url(#ig)" />
            <defs>
              <linearGradient id="ig" x1="0" y1="24" x2="24" y2="0">
                <stop offset="0%" stopColor="#F58529" />
                <stop offset="50%" stopColor="#DD2A7B" />
                <stop offset="100%" stopColor="#8134AF" />
              </linearGradient>
            </defs>
            <rect x="7" y="7" width="10" height="10" rx="3" stroke="white" strokeWidth="1.5" fill="none" />
            <circle cx="12" cy="12" r="2.5" stroke="white" strokeWidth="1.5" fill="none" />
            <circle cx="15.5" cy="8.5" r="0.75" fill="white" />
          </svg>
        ),
      },
    ],
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7">
        <rect width="32" height="32" rx="8" fill="#1877F2" />
        <path
          d="M22.5 16C22.5 12.41 19.59 9.5 16 9.5C12.41 9.5 9.5 12.41 9.5 16C9.5 19.24 11.84 21.93 14.94 22.42V17.89H13.19V16H14.94V14.48C14.94 12.75 15.97 11.79 17.54 11.79C18.29 11.79 19.08 11.92 19.08 11.92V13.62H18.21C17.35 13.62 17.06 14.15 17.06 14.69V16H19V17.89H17.06V22.42C20.16 21.93 22.5 19.24 22.5 16Z"
          fill="white"
        />
      </svg>
    ),
  },
  {
    id: "google",
    label: "Google Ads",
    description: "Search & Display leads",
   subPlatforms: [
    { id: "search",  label: "Search" },
    { id: "youtube", label: "YouTube" },
    { id: "gmail",   label: "Gmail" },
    { id: "display", label: "Display" },
  ],
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7">
        <rect width="32" height="32" rx="8" fill="#fff" stroke="#E8E0D2" />
        <path d="M16 10C12.69 10 10 12.69 10 16C10 19.31 12.69 22 16 22C19.31 22 22 19.31 22 16H16V10Z" fill="#4285F4" />
        <path d="M22 16C22 12.69 19.31 10 16 10V16H22Z" fill="#34A853" />
        <path d="M10 16C10 19.31 12.69 22 16 22V16H10Z" fill="#FBBC05" />
        <path d="M16 22C19.31 22 22 19.31 22 16H16V22Z" fill="#EA4335" />
      </svg>
    ),
  },
];

const FILTERS = [
  { key: "status", label: "Status", options: ["", "new", "contacted", "converted"] },
  { key: "limit", label: "Limit", options: ["", "10", "25", "50", "100"] },
];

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
      className="flex items-center gap-1.5 rounded-lg border border-[#E8E0D2] bg-white px-3 py-1.5 text-xs font-semibold text-[#0C1B3A] transition hover:border-[#C89B3C] hover:text-[#C89B3C]"
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
      {copied ? "Copied!" : "Copy URL"}
    </button>
  );
};

const AdLeadsURLGenerator = () => {
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [selectedSubPlatform, setSelectedSubPlatform] = useState(null);
  const [filters, setFilters] = useState({ status: "", limit: "" });

  const handlePlatformSelect = (platformId) => {
    setSelectedPlatform(platformId);
    setSelectedSubPlatform(null);
  };

const buildURL = () => {
  if (!selectedPlatform) return "";

  const params = new URLSearchParams();

  if (filters.status) {
    params.set("status", filters.status);
  }

  if (filters.limit) {
    params.set("limit", filters.limit);
  }

  // Google Ads
  if (selectedPlatform === "google") {
    return `${API_BASE}/google-ads-leads?${params.toString()}`;
  }

  // Meta Ads
  const platformParam = selectedSubPlatform || "facebook";
  params.set("platform", platformParam);

  return `${API_BASE}/ad-leads?${params.toString()}`;
};

  const generatedURL = buildURL();
  const activePlatform = PLATFORMS.find((p) => p.id === selectedPlatform);

  const platformLabel = selectedSubPlatform
    ? activePlatform?.subPlatforms?.find((s) => s.id === selectedSubPlatform)?.label
    : activePlatform?.label;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#C89B3C]">
          Lead API URL Generator
        </p>
        <p className="mt-0.5 text-sm text-slate-500">
          Select a platform to generate a shareable API URL for fetching leads.
        </p>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-4">
        {PLATFORMS.map((platform) => {
          const active = selectedPlatform === platform.id;
          return (
            <button
              key={platform.id}
              type="button"
              onClick={() => handlePlatformSelect(platform.id)}
              className={`flex items-center gap-4 rounded-2xl border p-5 text-left transition ${
                active
                  ? "border-[#C89B3C] bg-[#FBF7EF] shadow-sm ring-2 ring-[#C89B3C]/20"
                  : "border-[#E8E0D2] bg-white hover:border-[#C89B3C]/50 hover:bg-[#FBF7EF]/50"
              }`}
            >
              {platform.icon}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-[#0C1B3A]">{platform.label}</p>
                <p className="text-xs text-slate-500">{platform.description}</p>
              </div>
              {active && (
                <div className="shrink-0 h-5 w-5 rounded-full bg-[#C89B3C] flex items-center justify-center">
                  <Check size={11} className="text-white" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {selectedPlatform === "meta" && activePlatform?.subPlatforms && (
        <div className="mb-4 rounded-2xl border border-[#E8E0D2] bg-white p-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-500">
            Filter by Platform
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setSelectedSubPlatform(null)}
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                selectedSubPlatform === null
                  ? "border-[#1877F2] bg-[#EEF4FF] text-[#1877F2]"
                  : "border-[#E8E0D2] bg-[#F6F1E8] text-slate-600 hover:border-[#1877F2]/40"
              }`}
            >
              {selectedSubPlatform === null && <Check size={13} />}
              All Meta
            </button>

            {activePlatform.subPlatforms.map((sub) => {
              const active = selectedSubPlatform === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubPlatform(sub.id)}
                  className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "border-[#1877F2] bg-[#EEF4FF] text-[#1877F2]"
                      : "border-[#E8E0D2] bg-[#F6F1E8] text-slate-600 hover:border-[#1877F2]/40"
                  }`}
                >
                  {sub.icon}
                  {sub.label}
                  {active && <Check size={13} />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selectedPlatform && (
        <div className="mb-6 rounded-2xl border border-[#E8E0D2] bg-white p-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-500">
            Optional Filters
          </p>
          <div className="flex flex-wrap gap-4">
            {FILTERS.map((f) => (
              <div key={f.key} className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500">{f.label}</label>
                <select
                  value={filters[f.key]}
                  onChange={(e) => setFilters((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  className="rounded-xl border border-[#E8E0D2] bg-[#F6F1E8] px-3 py-2 text-sm text-[#0C1B3A] outline-none focus:border-[#C89B3C] focus:ring-2 focus:ring-[#C89B3C]/20"
                >
                  {f.options.map((o) => (
                    <option key={o} value={o}>
                      {o === "" ? `All ${f.label}s` : o.charAt(0).toUpperCase() + o.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {generatedURL ? (
        <div className="rounded-2xl border border-[#C89B3C]/40 bg-[#FBF7EF] p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Link2 size={15} className="text-[#C89B3C]" />
              <p className="text-xs font-bold uppercase tracking-widest text-[#C89B3C]">
                Generated URL
              </p>
            </div>
            <CopyButton text={generatedURL} />
          </div>

          <div className="rounded-xl border border-[#E8E0D2] bg-white px-4 py-3">
            <code className="break-all font-mono text-sm text-[#0C1B3A]">
              {generatedURL}
            </code>
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Paste this URL in a browser, Postman, Twilio, or any platform — it returns all{" "}
            <span className="font-semibold text-[#0C1B3A]">{platformLabel}</span> leads as JSON.
          </p>

          <div className="mt-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Use it anywhere</p>
            {[
              { label: "Browser", value: "Open in any browser tab" },
              { label: "Postman", value: "GET → paste URL → Send" },
              { label: "Twilio", value: `fetch("${generatedURL}")` },
              { label: "cURL", value: `curl "${generatedURL}"` },
            ].map((ex) => (
              <div key={ex.label} className="flex items-center gap-3 rounded-xl border border-[#E8E0D2] bg-white px-3 py-2.5">
                <ChevronRight size={13} className="shrink-0 text-[#C89B3C]" />
                <span className="w-20 shrink-0 text-xs font-bold text-slate-500">{ex.label}</span>
                <code className="truncate font-mono text-xs text-slate-600">{ex.value}</code>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex min-h-[140px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#E8E0D2] bg-white">
          <Link2 size={28} className="mb-2 text-slate-200" />
          <p className="text-sm font-semibold text-slate-400">
            Select a platform to generate the URL
          </p>
        </div>
      )}
    </div>
  );
};

export default AdLeadsURLGenerator;