import { useState } from "react";
import { Button, Card, Input } from "@/ui/primitives";
import { useStore } from "@/store";
import { currentMonth, currencySymbol, parseMoney } from "@/calc";

/** Update every balance on one screen — the habit that brings users back. */
export default function UpdatePage({ onSaved }: { onSaved: () => void }) {
  const { state, lastBalance, saveMonth } = useStore();
  const prefix = currencySymbol(state.currencyCode) + " ";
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
    saveMonth(currentMonth(), balances);
    onSaved();
  };

  if (state.accounts.length === 0) {
    return <Card className="mt-16 text-center text-slate-400">Add an account first</Card>;
  }

  return (
    <div>
      <p className="mb-3 text-sm font-medium text-brand-600">Enter this month's balances</p>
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
      <Button size="lg" className="mt-4 w-full" onClick={save}>Save update</Button>
    </div>
  );
}
