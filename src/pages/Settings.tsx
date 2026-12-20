import { useState } from "react";
import { Button, Card, Dialog, Input } from "@/ui/primitives";
import { useStore } from "@/store";
import { parseMoney, freeAccountLimit } from "@/calc";
import Calculation from "@/pages/Calculation";

export default function Settings() {
  const { state, setPremium, setExpenses, switchCountry, reset } = useStore();
  const [expensesOpen, setExpensesOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [expensesText, setExpensesText] = useState(state.yearlyExpenses ? String(state.yearlyExpenses) : "");

  return (
    <div>
      <Card>
        <div className="flex items-center justify-between border-b border-brand-100 py-3 first:pt-0 last:border-0 last:pb-0">
          <div>
            <p className="text-sm font-medium">Premium</p>
            <p className="text-xs text-slate-500">{state.premium ? "Unlimited accounts" : `Free — ${freeAccountLimit} accounts`}</p>
          </div>
          {/* shortcut: demo toggle; Stripe/RevenueCat comes later */}
          <button
            role="switch"
            aria-checked={state.premium}
            aria-label="Toggle premium"
            onClick={() => setPremium(!state.premium)}
            className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              state.premium ? "bg-brand-500 justify-end" : "bg-slate-200 justify-start"
            }`}
          >
            <span className="block h-5 w-5 rounded-full bg-white shadow-sm transition-transform" />
          </button>
        </div>

        <div className="flex items-center justify-between border-b border-brand-100 py-3 last:border-0">
          <div>
            <p className="text-sm font-medium">Country</p>
            <p className="text-xs text-slate-500">{state.country === "us" ? "United States (USD)" : state.country === "ca" ? "Canada (CAD)" : "Europe (EUR)"}</p>
          </div>
          <Button variant="outline" size="sm" onClick={switchCountry}>Switch</Button>
        </div>

        <div className="flex items-center justify-between py-3">
          <div>
            <p className="text-sm font-medium">Yearly expenses</p>
            <p className="text-xs text-slate-500">{state.yearlyExpenses === 0 ? "Not set" : `$${state.yearlyExpenses}`}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setExpensesOpen(true)}>Edit</Button>
        </div>

        <div className="flex items-center justify-between border-t border-brand-100 py-3">
          <div>
            <p className="text-sm font-medium text-red-500">Fresh start</p>
            <p className="text-xs text-slate-500">Delete all accounts and history on this device</p>
          </div>
          <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => setResetOpen(true)}>Reset</Button>
        </div>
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
          <Button variant="outline" onClick={() => setExpensesOpen(false)}>Cancel</Button>
          <Button onClick={() => { setExpenses(parseMoney(expensesText)); setExpensesOpen(false); }}>Save</Button>
        </div>
      </Dialog>

      <Dialog open={resetOpen} onClose={() => setResetOpen(false)} title="Fresh start?">
        <p className="text-sm text-slate-600">
          This permanently deletes all accounts and balance history stored on this device. There is no undo.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setResetOpen(false)}>Cancel</Button>
          <Button className="bg-red-500 hover:bg-red-600" onClick={reset}>Delete everything</Button>
        </div>
      </Dialog>
    </div>
  );
}
