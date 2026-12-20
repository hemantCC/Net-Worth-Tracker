import { Button, Card, CardTitle, Input } from "@/ui/primitives";
import { useStore } from "@/store";
import {
  currencySuffix, fiProgress, fireTarget, inflatedTarget, money, netWorth, netWorthSeries, parseMoney, yearsToTarget,
} from "@/calc";
import { countryInfo, defaultInflation, defaultWithdrawalRate } from "@/types";

/** Percent input that treats blank/garbage as the stored value (no silent edits). */
const PercentInput = ({ value, onCommit }: {
  value: number;
  onCommit: (v: number) => void;
}) => (
  <Input
    className="w-20 text-right"
    inputMode="decimal"
    defaultValue={(value * 100).toString()}
    onBlur={(e) => onCommit(parseMoney(e.target.value) / 100)}
  />
);

export default function Plan() {
  const { state, setWithdrawalRate, setInflation, resetAssumptions } = useStore();
  const suffix = currencySuffix(state.currencyCode);
  const target = fireTarget(state.yearlyExpenses, state.withdrawalRate);
  const months = Object.keys(state.snapshots).sort();
  const worth = months.length ? netWorth(state.accounts, state.snapshots[months[months.length - 1]]) : 0;
  const series = netWorthSeries(state.accounts, state.snapshots);
  const years = yearsToTarget(series, target);
  const progress = target === 0 ? 0 : fiProgress(worth, target);
  const futureTarget = inflatedTarget(target, state.inflation, years);

  const isDefault = state.withdrawalRate === defaultWithdrawalRate && state.inflation === defaultInflation[state.country];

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
        <div className="mt-3 h-2.5 w-full rounded-full bg-white">
          <div className="h-2.5 rounded-full bg-brand-500 transition-all" style={{ width: `${progress * 100}%` }} />
        </div>
        <p className="mt-3 text-xs text-slate-500">
          {years === null
            ? "Record a few monthly updates and your pace will appear here."
            : `At your current pace, you could retire in about ${years.toFixed(1)} years.`}
        </p>
      </Card>

      {/* ——— How it's calculated: editable assumptions ——— */}
      <Card className="mt-3 md:mt-4">
        <div className="flex items-center justify-between">
          <CardTitle>Calculation</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={resetAssumptions}
            disabled={isDefault}
            title="Reset assumptions to defaults"
          >
            Reset to defaults
          </Button>
        </div>

        <div className="mt-3 space-y-2 text-xs text-slate-600">
          <Row label={`Yearly expenses`}>
            <b>{state.yearlyExpenses === 0 ? "not set" : money(state.yearlyExpenses, suffix)}</b>
          </Row>
          <Row label="Withdrawal rate (what you take out each year)">
            <span className="flex items-center gap-1">
              <PercentInput value={state.withdrawalRate} onCommit={setWithdrawalRate} />
              <span>%</span>
            </span>
          </Row>
          <Row label={`Inflation (default for ${countryInfo[state.country].label}: ${(defaultInflation[state.country] * 100).toFixed(1)}%)`}>
            <span className="flex items-center gap-1">
              <PercentInput value={state.inflation} onCommit={setInflation} />
              <span>%</span>
            </span>
          </Row>
          <hr className="border-brand-100" />
          <Row label={`FIRE target = expenses ÷ withdrawal rate`}>
            <b>{target === 0 ? "—" : money(target, suffix)}</b>
          </Row>
          {years !== null && target > 0 && (
            <Row label={`In today's money after ~${years.toFixed(1)} years, that target feels like`}>
              <b>{money(futureTarget, suffix)}</b>
            </Row>
          )}
          <Row label="Years to FI = remaining gap ÷ your average monthly growth">
            <b>{years === null ? "—" : `${years.toFixed(1)} yrs`}</b>
          </Row>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
          The 4% withdrawal rule already accounts for inflation during retirement: the target is in today's money,
          with spending assumed to rise each year. The inflation rate above is used to show what that target
          means in future dollars — it does not change the math, only the translation.
        </p>
      </Card>

      <p className="mt-4 text-center text-xs text-slate-400">For education only, not financial advice.</p>
    </div>
  );
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4">
    <span>{label}</span>
    <span className="shrink-0 text-right">{children}</span>
  </div>
);
