import { Button, Card, CardTitle, Input } from "@/ui/primitives";
import { useStore } from "@/store";
import { currencySuffix, fireTarget, inflatedTarget, money, netWorthSeries, parseMoney, yearsToTarget } from "@/calc";
import { countryInfo, defaultInflation, defaultWithdrawalRate } from "@/types";

/** Percent input: commits on blur; blank/garbage leaves the stored value unchanged. */
const PercentInput = ({ value, onCommit }: { value: number; onCommit: (v: number) => void }) => (
  <Input
    className="w-20 text-right"
    inputMode="decimal"
    defaultValue={(value * 100).toString()}
    onBlur={(e) => onCommit(parseMoney(e.target.value) / 100)}
  />
);

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4">
    <span>{label}</span>
    <span className="shrink-0 text-right">{children}</span>
  </div>
);

/** Editable assumptions behind the FIRE number, in their own menu item. */
export default function Calculation() {
  const { state, setWithdrawalRate, setInflation, resetAssumptions } = useStore();
  const suffix = currencySuffix(state.currencyCode);
  const target = fireTarget(state.yearlyExpenses, state.withdrawalRate);
  const series = netWorthSeries(state.accounts, state.snapshots);
  const years = yearsToTarget(series, target);
  const futureTarget = inflatedTarget(target, state.inflation, years);
  const isDefault = state.withdrawalRate === defaultWithdrawalRate && state.inflation === defaultInflation[state.country];

  return (
    <div>
      <Card>
        <div className="flex items-center justify-between">
          <CardTitle>Calculation</CardTitle>
          <Button variant="ghost" size="sm" onClick={resetAssumptions} disabled={isDefault} title="Reset assumptions to defaults">
            Reset to defaults
          </Button>
        </div>

        <div className="mt-3 space-y-2 text-xs text-slate-600">
          <Row label="Yearly expenses">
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
          <Row label="FIRE target = expenses ÷ withdrawal rate">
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
