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
    <div className="flex min-w-0 items-center gap-2">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600">
        <Mic className="h-4 w-4 text-white" />
      </div>
      <span className="truncate font-semibold text-gray-900">{brand.appName}</span>
    </div>
  );
}
