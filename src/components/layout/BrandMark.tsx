import { Mic } from "lucide-react";
import { brand } from "@/lib/brand";

/** Logo + naam linksboven in de zijbalk, per huisstijl. */
export default function BrandMark() {
  if (brand.id === "vector") {
    return (
      <div className="flex min-w-0 items-center gap-2">
        {/* Beeldmerk VECTOR Engineering: vector-pijl (zon → water) */}
        <svg viewBox="0 0 34 34" className="h-8 w-8 shrink-0" aria-hidden="true">
          <rect width="34" height="34" rx="6" fill="#0a3b3f" />
          <line x1="9" y1="25" x2="25" y2="9" stroke="#f5a623" strokeWidth="3" strokeLinecap="round" />
          <polyline points="15,9 25,9 25,19" fill="none" stroke="#0bbcae" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="min-w-0 leading-tight">
          <span className="brand-head block truncate text-[15px] text-[#0a3b3f]">
            <b className="font-bold tracking-wide">VECTOR</b> <span className="font-medium">Engineering</span>
          </span>
          <span className="block truncate text-[11px] font-medium uppercase tracking-wider text-[#5f7874]">
            {brand.appName}
          </span>
        </span>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/25 ring-1 ring-inset ring-white/20">
        <Mic className="h-[18px] w-[18px] text-white" />
      </div>
      <span className="truncate text-[15px] font-semibold tracking-tight text-gray-900">{brand.appName}</span>
    </div>
  );
}
