import { useEffect, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { Flag } from "@/ui/flag";
import { countries, countryOrder, type Country } from "@/types";

/** Regions for grouping the country list. */
const regionOf = (c: Country): "Americas" | "Europe" | "Asia" =>
  ["us", "ca"].includes(c) ? "Americas" : ["cn", "in"].includes(c) ? "Asia" : "Europe";

/** Elegant open-on-click country picker: search + grouped flag rows.
 * Shared by Setup and Settings (native selects can't render flag images). */
export const CountryPicker = ({ value, onChange, placeholder = "Select your country" }: {
  value: Country | null;
  onChange: (c: Country | null) => void;
  placeholder?: string;
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click.
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const filtered = countryOrder.filter((c) =>
    countries[c].label.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`flex w-full items-center gap-3 rounded-xl border-0 px-4 py-3 text-left text-sm transition-colors ${
          open ? "bg-brand-50" : "bg-surface hover:bg-brand-50"
        }`}
      >
        {value ? (
          <>
            <Flag country={value} size={20} />
            <span className="flex-1">
              <span className="font-medium">{countries[value].label}</span>
              <span className="ml-2 text-xs text-slate-500">{countries[value].currencyCode}</span>
            </span>
          </>
        ) : (
          <span className="flex-1 text-slate-500">{placeholder}</span>
        )}
        <ChevronDown size={18} className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl bg-surface shadow-xl ring-1 ring-brand-100">
          <div className="flex items-center gap-2 border-b border-brand-100 px-4 py-2.5">
            <Search size={16} className="text-slate-400" />
            <input
              autoFocus /* search field: keyboard is expected here */
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
          </div>
          <div className="max-h-64 overflow-y-auto py-1">
            {(["Americas", "Europe", "Asia"] as const).map((region) => {
              const codes = filtered.filter((c) => regionOf(c) === region);
              if (codes.length === 0) return null;
              return (
                <div key={region}>
                  <p className="px-4 pb-0.5 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{region}</p>
                  {codes.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => { onChange(c); setOpen(false); setQuery(""); }}
                      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors ${
                        c === value ? "bg-brand-100" : "hover:bg-brand-50"
                      }`}
                    >
                      <Flag country={c} size={20} />
                      <span className="flex-1 font-medium">{countries[c].label}</span>
                      {c === value && <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />}
                    </button>
                  ))}
                </div>
              );
            })}
            {filtered.length === 0 && (
              <p className="px-4 py-4 text-sm text-slate-400">No matches</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
