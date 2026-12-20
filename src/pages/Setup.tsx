import { useEffect, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { Button, Input } from "@/ui/primitives";
import { NetWorthLogo } from "@/ui/logo";
import { useStore } from "@/store";
import { parseMoney } from "@/calc";
import { countries, countryOrder, type Country } from "@/types";

/** Regions for grouping the country list. */
const regionOf = (c: Country): "Americas" | "Europe" | "Asia" =>
  ["us", "ca"].includes(c) ? "Americas" : ["cn", "in"].includes(c) ? "Asia" : "Europe";

export default function SetupPage() {
  const { setup, t } = useStore();
  const [country, setCountry] = useState<Country | null>(null);
  const [expenses, setExpenses] = useState("");

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6">
      <div className="mb-8 text-center">
        <div className="flex justify-center"><NetWorthLogo size={72} /></div>
        <h1 className="mt-4 text-2xl font-semibold text-slate-800">{t("Welcome")}</h1>
        <p className="mt-2 text-sm text-slate-500">
          Track your net worth in 2 minutes a month.
          <br />
          Your data never leaves your device.
        </p>
      </div>

      <p className="mb-2 text-sm font-medium">{t("Where do you live?")}</p>
      <CountryPicker value={country} onChange={setCountry} />

      {/* Preview of the picked country so the choice feels concrete. */}
      {country && (
        <div className="mb-6 mt-3 flex items-center gap-4 rounded-2xl border-2 border-brand-500 bg-brand-100 px-4 py-3">
          <span className="text-3xl">{countries[country].flag}</span>
          <div>
            <p className="font-medium">{countries[country].label}</p>
            <p className="text-xs text-slate-500">
              Currency: {countries[country].currencyCode} · Default inflation: {(countries[country].inflation * 100).toFixed(1)}%
            </p>
          </div>
        </div>
      )}
      {!country && <div className="mb-6" />}

      <p className="mb-2 text-sm font-medium">{t("Yearly expenses (optional)")}</p>
      <Input value={expenses} onChange={(e) => setExpenses(e.target.value)} placeholder="e.g. 40000" inputMode="decimal" className="mb-6" />

      <Button size="lg" disabled={!country} onClick={() => setup(country!, parseMoney(expenses))}>
        {t("Get started")}
      </Button>

      <p className="mt-10 text-center text-xs text-slate-400">For education only, not financial advice.</p>
    </div>
  );
}

/** Elegant open-on-click country picker: search + grouped flag rows. */
const CountryPicker = ({ value, onChange }: {
  value: Country | null;
  onChange: (c: Country | null) => void;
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
            <span className="text-2xl">{countries[value].flag}</span>
            <span className="flex-1">
              <span className="font-medium">{countries[value].label}</span>
              <span className="ml-2 text-xs text-slate-500">{countries[value].currencyCode}</span>
            </span>
          </>
        ) : (
          <span className="flex-1 text-slate-500">Select your country</span>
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
                      <span className="text-xl">{countries[c].flag}</span>
                      <span className="flex-1 font-medium">{countries[c].label}</span>
                      <span className="text-xs text-slate-500">{countries[c].currencyCode}</span>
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
