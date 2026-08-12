import { useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function MetaCallback() {
  useEffect(() => {
    window.location.href = "/dashboard/ad-leads";
  }, []);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <Loader2 size={32} className="animate-spin text-indigo-600" />
      <p className="text-slate-600">Finishing connection to Meta…</p>
    </div>
  );
}