import { useState } from "react";
import { Button, Input } from "@/ui/primitives";
import { useStore } from "@/store";
import { parseMoney } from "@/calc";
import { countryInfo, countryOrder, type Country } from "@/types";

export default function SetupPage() {
  const { setup } = useStore();
  const [country, setCountry] = useState<Country | null>(null);
  const [expenses, setExpenses] = useState("");

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <div className="mb-8 text-center">
        <div className="text-5xl">💰</div>
        <h1 className="mt-4 text-2xl font-semibold text-slate-800">Welcome</h1>
        <p className="mt-2 text-sm text-slate-500">
          Track your net worth in 2 minutes a month.
          <br />
          Your data never leaves your device.
        </p>
      </div>

      <p className="mb-2 text-sm font-medium">Where do you live?</p>
      <div className="mb-6 grid grid-cols-3 gap-2 sm:gap-3">
        {countryOrder.map((c) => (
          <CountryCard
            key={c}
            country={c}
            selected={country === c}
            onClick={() => setCountry(c)}
          />
        ))}
      </div>

      <p className="mb-2 text-sm font-medium">Yearly expenses (optional)</p>
      <Input value={expenses} onChange={(e) => setExpenses(e.target.value)} placeholder="e.g. 40000" inputMode="decimal" className="mb-6" />

      <Button size="lg" disabled={!country} onClick={() => setup(country!, parseMoney(expenses))}>
        Get started
      </Button>

      <p className="mt-10 text-center text-xs text-slate-400">For education only, not financial advice.</p>
    </div>
  );
}

const CountryCard = ({ country, selected, onClick }: {
  country: Country;
  selected: boolean;
  onClick: () => void;
}) => {
  const { label, flag, currencyCode } = countryInfo[country];
  return (
    <button
      onClick={onClick}
      className={`rounded-2xl border-2 px-2 py-4 transition-colors ${
        selected ? "border-brand-500 bg-brand-100" : "border-brand-100 bg-white hover:bg-brand-50"
      }`}
    >
      <div className="text-3xl">{flag}</div>
      <div className="mt-1 truncate text-xs font-medium sm:text-sm">{label}</div>
      <div className="text-xs text-slate-500">{currencyCode}</div>
    </button>
  );
};
