import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button, Card, Input } from "@/ui/primitives";
import { useStore } from "@/store";
import { currentMonth, currencySymbol, parseMoney } from "@/calc";

/** Update the balances of a chosen month — the habit that brings users back. */
export default function UpdatePage({ initialMonth, onSaved, onBack }: {
  initialMonth: string;
  onSaved: () => void;
  /** Exit without saving (iOS PWA users have no other back affordance here). */
  onBack: () => void;
}) {
  const { state, lastBalance, saveMonth } = useStore();
  const prefix = currencySymbol(state.currencyCode) + " ";
  const [month, setMonth] = useState(initialMonth);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      state.accounts.map((a) => {
        const b = lastBalance(a.id);
        return [a.id, b === 0 ? "" : b.toFixed(2)];
      }),
    ),
  );

  const save = () => {
    const balances: Record<string, number> = {};
    for (const a of state.accounts) {
      // Debts are saved positive but subtracted in the net worth total.
      balances[a.id] = Math.abs(parseMoney(values[a.id] ?? ""));
    }
    saveMonth(month, balances);
    onSaved();
  };

  if (state.accounts.length === 0) {
    return <Card className="mt-16 text-center text-slate-400">Add an account first</Card>;
  }

  return (
    <div>
      <p className="mb-3 text-sm font-medium text-brand-600">Enter the balances for this month</p>

      <div className="mb-4 flex items-center gap-3">
        <label className="text-xs font-medium text-slate-500">Month</label>
        <input
          type="month"
          value={month}
          max={currentMonth()}
          onChange={(e) => setMonth(e.target.value || currentMonth())}
          className="rounded-xl border-0 bg-white px-3 py-2 text-sm outline-none"
        />
        {state.snapshots[month] && (
          <span className="text-[11px] text-slate-400">Already recorded — saving will overwrite</span>
        )}
      </div>

      <Card className="space-y-2">
        {state.accounts.map((a) => (
          <div key={a.id} className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{a.name}</p>
              <p className="text-xs text-slate-500">{a.type}</p>
            </div>
            <div className="flex items-center">
              <span className="mr-1 text-xs text-slate-400">{prefix}</span>
              <Input
                className="w-28 text-right"
                inputMode="decimal"
                value={values[a.id] ?? ""}
                onChange={(e) => setValues((v) => ({ ...v, [a.id]: e.target.value }))}
              />
            </div>
          </div>
        ))}
      </Card>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button size="lg" variant="outline" className="flex items-center justify-center gap-2 sm:flex-1"
          onClick={onBack}>
          <ArrowLeft size={18} /> Back
        </Button>
        <Button size="lg" className="sm:flex-1" onClick={save}>Save update</Button>
      </div>
    </div>
  );
}
