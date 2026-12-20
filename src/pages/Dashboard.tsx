import { useState } from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardTitle } from "@/ui/primitives";
import { useStore } from "@/store";
import {
  bucketedNetWorth, currencySuffix, fiProgress, fireTarget, money, netWorth, netWorthSeries, yearsToTarget,
  type ChartGranularity,
} from "@/calc";

/** Only show granularities the recorded data can actually support. */
const granularitiesFor = (months: string[]): ChartGranularity[] =>
  months.length >= 24 ? ["monthly", "yearly"] : ["monthly"];

export default function Dashboard() {
  const { state } = useStore();
  const suffix = currencySuffix(state.currencyCode);
  const [granularity, setGranularity] = useState<ChartGranularity>("monthly");

  const months = Object.keys(state.snapshots).sort();
  const latest = months[months.length - 1];
  const balances = latest ? state.snapshots[latest] : {};
  const worth = netWorth(state.accounts, balances);
  const target = fireTarget(state.yearlyExpenses, state.withdrawalRate);
  const progress = fiProgress(worth, target);
  const series = netWorthSeries(state.accounts, state.snapshots);
  const change = series.length >= 2 ? series[series.length - 1] - series[series.length - 2] : null;
  const years = target > 0 ? yearsToTarget(series, target) : null;

  const chartData = bucketedNetWorth(state.accounts, state.snapshots, granularity);
  const granularities = granularitiesFor(months);

  return (
    <div>
      <Card className="text-center">
        <p className="text-sm text-brand-600">Your net worth</p>
        <p className="mt-1 text-4xl font-bold">{money(worth, suffix)}</p>
        {change !== null && (
          <p className={`mt-2 text-sm font-medium ${change >= 0 ? "text-green-600" : "text-red-500"}`}>
            {change >= 0 ? "▲" : "▼"} {money(change, suffix)} vs last month
          </p>
        )}
        {state.accounts.length === 0 && (
          <p className="mt-2 text-sm text-slate-400">Add your accounts to begin</p>
        )}
      </Card>

      {target > 0 && (
        <Card className="mt-3 md:mt-4">
          <div className="flex justify-between text-sm">
            <CardTitle>Financial independence</CardTitle>
            <span className="font-bold">{Math.round(progress * 100)}%</span>
          </div>
          <div className="mt-3 h-2.5 w-full rounded-full bg-surface">
            <div className="h-2.5 rounded-full bg-brand-500 transition-all" style={{ width: `${progress * 100}%` }} />
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {years === null
              ? `Target: ${money(target, suffix)} (${Math.round(1 / state.withdrawalRate)}x yearly expenses, the ${(state.withdrawalRate * 100).toFixed(1)}% rule)`
              : `At your pace, about ${years.toFixed(1)} years to go 🎉`}
          </p>
        </Card>
      )}

      {/* ——— Net worth over time, switchable granularity ——— */}
      {chartData.length >= 1 && (
        <Card className="mt-3 md:mt-4">
          <div className="flex items-center justify-between">
            <CardTitle>Net worth over time</CardTitle>
            {granularities.length > 1 && (
              <div className="flex gap-0.5 rounded-lg bg-surface p-1">
                {granularities.map((g) => (
                  <button
                    key={g}
                    onClick={() => setGranularity(g)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      g === granularity ? "bg-brand-100 text-brand-600" : "text-slate-400 hover:text-brand-600"
                    }`}
                  >
                    {g === "monthly" ? "M" : "Y"}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="mt-2 h-44">
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94a3b8" minTickGap={20} />
                <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" width={52} />
                <Tooltip formatter={(v) => money(Number(v), suffix)} contentStyle={{ borderRadius: 12 }} />
                <Line type="monotone" dataKey="worth" stroke="#4fa8f5" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}
    </div>
  );
}
