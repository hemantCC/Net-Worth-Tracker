import { allTypes, isDebt, type Account, type Country, type Snapshots } from "@/types";

/** All finance calculations — pure functions (ported from the Flutter version). */

/** Net worth = assets minus debts. Balances are always positive numbers. */
export const netWorth = (accounts: Account[], balances: Record<string, number>): number =>
  accounts.reduce((sum, a) => sum + (balances[a.id] ?? 0) * (isDebt(a.type) ? -1 : 1), 0);

/** FIRE target: yearly expenses / withdrawal rate (4% rule => 25x). */
export const fireTarget = (yearlyExpenses: number, withdrawalRate = 0.04): number =>
  withdrawalRate <= 0 ? 0 : yearlyExpenses / withdrawalRate;

/** What today's target equals in future money after `years` of inflation. */
export const inflatedTarget = (target: number, inflation: number, years: number | null): number =>
  years === null || target <= 0 ? target : target * Math.pow(1 + inflation, years);

/** Progress toward financial independence, 0..1 (clamped). */
export const fiProgress = (worth: number, target: number): number =>
  target <= 0 ? 0 : Math.min(1, Math.max(0, worth / target));

/** Net worth series ordered oldest -> newest month. */
export const netWorthSeries = (accounts: Account[], snapshots: Snapshots): number[] =>
  Object.keys(snapshots)
    .sort()
    .map((m) => netWorth(accounts, snapshots[m]));

/** Years to reach target at the average monthly change in series; null if unknowable. */
export const yearsToTarget = (series: number[], target: number): number | null => {
  if (series.length < 2) return null;
  const monthlyGrowth = (series[series.length - 1] - series[0]) / (series.length - 1);
  const remaining = target - series[series.length - 1];
  if (monthlyGrowth <= 0 || remaining <= 0) return null;
  return remaining / monthlyGrowth / 12;
};

/** Money with thousands separators. Suffix for CAD disambiguation. */
export const money = (v: number, suffix = ""): string => {
  const neg = v < 0;
  const [whole, cents] = Math.abs(v).toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${neg ? "-" : ""}$${grouped}.${cents}${suffix}`;
};

/** Parses user money input: ignores commas/$/spaces, blank or garbage gives 0. */
export const parseMoney = (text: string): number => {
  const cleaned = text.replace(/[,$\s]/g, "");
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && cleaned !== "" ? parsed : 0;
};

export const currentMonth = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

export const currencySymbol = (code: string): string =>
  code === "EUR" ? "€" : code === "CAD" ? "CA$" : "$";

/** Amounts show a currency suffix everywhere except the US dollar. */
export const currencySuffix = (code: string): string =>
  code === "USD" ? "" : ` ${code}`;

export const freeAccountLimit = 5;
export const canAddAccount = (accounts: Account[], premium: boolean): boolean =>
  premium || accounts.length < freeAccountLimit;

/** Type options for the dialog; keeps an existing type listed after a country switch. */
export const typeOptionsFor = (country: Country, current?: string): string[] => {
  const types = allTypes(country);
  return current && !types.includes(current) ? [...types, current] : types;
};
