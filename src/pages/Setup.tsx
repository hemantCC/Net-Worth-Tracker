import { useState } from "react";
import { Button, Input, Select } from "@/ui/primitives";
import { useStore } from "@/store";
import { parseMoney } from "@/calc";
import { countries, countryOrder, type Country } from "@/types";

export default function SetupPage() {
  const { setup, t } = useStore();
  const [country, setCountry] = useState<Country | null>(null);
  const [expenses, setExpenses] = useState("");

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6">
      <div className="mb-8 text-center">
        <div className="text-5xl">💰</div>
        <h1 className="mt-4 text-2xl font-semibold text-slate-800">{t("Welcome")}</h1>
        <p className="mt-2 text-sm text-slate-500">
          Track your net worth in 2 minutes a month.
          <br />
          Your data never leaves your device.
        </p>
      </div>

      <p className="mb-2 text-sm font-medium">{t("Where do you live?")}</p>
      {/* Dropdown: scales to many countries better than a card grid. */}
      <Select
        value={country ?? ""}
        onChange={(e) => setCountry((e.target.value || null) as Country | null)}
        className="mb-3"
      >
        <option value="">— {t("Country")} —</option>
        {countryOrder.map((c) => (
          <option key={c} value={c}>
            {countries[c].flag} {countries[c].label} ({countries[c].currencyCode})
          </option>
        ))}
      </Select>

      {/* Preview of the picked country so the choice feels concrete. */}
      {country && (
        <div className="mb-6 flex items-center gap-4 rounded-2xl border-2 border-brand-500 bg-brand-100 px-4 py-3">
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
