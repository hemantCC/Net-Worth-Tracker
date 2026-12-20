import { useState } from "react";
import { Button, Card, Dialog, Input, Select } from "@/ui/primitives";
import { useStore } from "@/store";
import { parseMoney, freeAccountLimit } from "@/calc";
import Calculation from "@/pages/Calculation";
import { countries, countryOrder, supportedCurrencies } from "@/types";
import { languages } from "@/i18n";

/** A Settings row with a labelled value and an optional control on the right. */
const Row = ({ title, subtitle, children, last }: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  last?: boolean;
}) => (
  <div className={`flex items-center justify-between gap-3 py-3 ${last ? "" : "border-b border-brand-100"}`}>
    <div>
      <p className="text-sm font-medium">{title}</p>
      {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
    </div>
    {children}
  </div>
);

const Toggle = ({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) => (
  <button
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
      checked ? "bg-brand-500 justify-end" : "bg-slate-200 justify-start"
    }`}
  >
    <span className="block h-5 w-5 rounded-full bg-white shadow-sm transition-transform" />
  </button>
);

export default function Settings() {
  const { state, t, setPremium, setExpenses, setCountry, setCurrency, setLanguage, setTheme, reset } = useStore();
  const [expensesOpen, setExpensesOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [expensesText, setExpensesText] = useState(state.yearlyExpenses ? String(state.yearlyExpenses) : "");

  const countryCfg = countries[state.country];

  return (
    <div>
      <Card>
        {/* shortcut: demo toggle; Stripe/RevenueCat comes later */}
        <Row title={t("Premium")} subtitle={state.premium ? "Unlimited accounts" : `Free — ${freeAccountLimit} accounts`}>
          <Toggle checked={state.premium} onChange={() => setPremium(!state.premium)} label="Toggle premium" />
        </Row>

        <Row title={t("Theme")} subtitle={state.theme === "dark" ? "Dark" : "Light"}>
          <Toggle checked={state.theme === "dark"} onChange={() => setTheme(state.theme === "dark" ? "light" : "dark")} label={t("Theme")} />
        </Row>

        <Row title={t("Language")}>
          <Select className="w-36" value={state.language} onChange={(e) => setLanguage(e.target.value as typeof state.language)}>
            {languages.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
          </Select>
        </Row>

        <Row title={t("Country")} subtitle={`${countryCfg.flag} ${countryCfg.label} · ${countryCfg.currencyCode}`}>
          <Select className="w-36" value={state.country} onChange={(e) => setCountry(e.target.value as typeof state.country)}>
            {countryOrder.map((c) => (
              <option key={c} value={c}>{countries[c].flag} {countries[c].label}</option>
            ))}
          </Select>
        </Row>

        <Row title={t("Currency")} subtitle="Change at any time; affects display only">
          <Select className="w-24" value={state.currencyCode} onChange={(e) => setCurrency(e.target.value)}>
            {supportedCurrencies.map((code) => <option key={code}>{code}</option>)}
          </Select>
        </Row>

        <Row title="Yearly expenses" subtitle={state.yearlyExpenses === 0 ? "Not set" : `${state.yearlyExpenses}`}>
          <Button variant="outline" size="sm" onClick={() => setExpensesOpen(true)}>{t("Edit")}</Button>
        </Row>

        <Row title={t("Fresh start")} subtitle="Delete all accounts and history on this device" last>
          <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => setResetOpen(true)}>
            {t("Delete")}
          </Button>
        </Row>
      </Card>

      <Card className="mt-3">
        <p className="flex items-center gap-2 text-sm font-semibold">🔒 Your financial data never leaves your device.</p>
        <p className="mt-2 text-xs text-slate-500">
          There is no account, no login and no bank sync. All balances live in this browser's local storage only.
        </p>
        <p className="mt-3 text-xs text-slate-500">This app is for education only, not financial advice.</p>
      </Card>

      {/* The calculation assumptions live in Settings now — one menu item fewer. */}
      <Calculation />

      <Dialog open={expensesOpen} onClose={() => setExpensesOpen(false)} title="Yearly expenses">
        <Input value={expensesText} onChange={(e) => setExpensesText(e.target.value)} inputMode="decimal" placeholder="e.g. 40000" />
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setExpensesOpen(false)}>{t("Cancel")}</Button>
          <Button onClick={() => { setExpenses(parseMoney(expensesText)); setExpensesOpen(false); }}>{t("Save")}</Button>
        </div>
      </Dialog>

      <Dialog open={resetOpen} onClose={() => setResetOpen(false)} title="Fresh start?">
        <p className="text-sm text-slate-600">
          This permanently deletes all accounts and balance history stored on this device. There is no undo.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setResetOpen(false)}>{t("Cancel")}</Button>
          <Button className="bg-red-500 hover:bg-red-600" onClick={reset}>Delete everything</Button>
        </div>
      </Dialog>
    </div>
  );
}
