import { Button, Card, CardTitle } from "@/ui/primitives";
import { CalendarPlus, Pencil } from "lucide-react";
import { useStore } from "@/store";
import { currencySuffix, money, netWorth } from "@/calc";

/** The ledger: every recorded month, newest first — open any of them to revise. */
const monthLabel = (month: string): string => {
  const [y, m] = month.split("-");
  return new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(
    new Date(Number(y), Number(m) - 1, 1),
  );
};

export default function History({ onRecord, onEditMonth }: {
  onRecord: () => void;
  onEditMonth: (month: string) => void;
}) {
  const { state } = useStore();
  const suffix = currencySuffix(state.currencyCode);
  const months = Object.keys(state.snapshots).sort().reverse();

  return (
    <div>
      <Button size="lg" className="flex w-full items-center justify-center gap-2" onClick={onRecord}>
        <CalendarPlus size={18} /> Record this month
      </Button>

      {months.length === 0 ? (
        <Card className="mt-4 text-center text-slate-400">
          <p className="text-4xl">📅</p>
          <p className="mt-3">No months recorded yet</p>
        </Card>
      ) : (
        <Card className="mt-4 p-0">
          <div className="border-b border-brand-100 px-4 pt-3">
            <CardTitle>Recorded months</CardTitle>
          </div>
          {months.map((m) => {
            const worth = netWorth(state.accounts, state.snapshots[m]);
            return (
              <button
                key={m}
                onClick={() => onEditMonth(m)}
                className="flex w-full items-center justify-between border-b border-brand-100/60 px-4 py-3 text-left text-sm last:border-0 hover:bg-surface/60"
              >
                <span className="font-medium">{monthLabel(m)}</span>
                <span className="flex items-center gap-3">
                  <span className="font-semibold">{money(worth, suffix)}</span>
                  <Pencil size={14} className="text-slate-400" />
                </span>
              </button>
            );
          })}
        </Card>
      )}

      <p className="mt-3 text-center text-[11px] text-slate-400">
        Tap a month to view or fix its balances. The newest value is your current net worth.
      </p>
    </div>
  );
}
