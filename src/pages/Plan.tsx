import { Card, CardTitle } from "@/ui/primitives";
import { useStore } from "@/store";
import { currencySuffix, fiProgress, fireTarget, money, netWorth, netWorthSeries, yearsToTarget } from "@/calc";

export default function Plan() {
  const { state } = useStore();
  const suffix = currencySuffix(state.currencyCode);
  const target = fireTarget(state.yearlyExpenses, state.withdrawalRate);
  const months = Object.keys(state.snapshots).sort();
  const worth = months.length ? netWorth(state.accounts, state.snapshots[months[months.length - 1]]) : 0;
  const series = netWorthSeries(state.accounts, state.snapshots);
  const years = yearsToTarget(series, target);
  const progress = target === 0 ? 0 : fiProgress(worth, target);

  return (
    <div>
      <Card className="text-center">
        <p className="text-sm text-brand-600">To retire you need</p>
        <p className="mt-1 text-3xl font-bold">{target === 0 ? "—" : money(target, suffix)}</p>
        <p className="mt-2 text-xs text-slate-500">
          {target === 0
            ? "Set your yearly expenses first (Settings)"
            : `${Math.round(1 / state.withdrawalRate)} × yearly expenses ÷ the ${(state.withdrawalRate * 100).toFixed(1)}% rule (in today's money)`}
        </p>
      </Card>

      <Card className="mt-3 md:mt-4">
        <CardTitle>You're {target === 0 ? "—" : `${Math.round(progress * 100)}%`} there</CardTitle>
        <div className="mt-3 h-2.5 w-full rounded-full bg-surface">
          <div className="h-2.5 rounded-full bg-brand-500 transition-all" style={{ width: `${progress * 100}%` }} />
        </div>
        <p className="mt-3 text-xs text-slate-500">
          {years === null
            ? "Record a few monthly updates and your pace will appear here."
            : `At your current pace, you could retire in about ${years.toFixed(1)} years.`}
        </p>
      </Card>

      <p className="mt-4 text-center text-xs text-slate-400">For education only, not financial advice.</p>
    </div>
  );
}
