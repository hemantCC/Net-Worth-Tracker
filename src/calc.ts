import { assetTypes, debtTypes, isDebt, type Account, type Country, type Snapshots } from "@/types";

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

export type ChartGranularity = "daily" | "weekly" | "monthly" | "yearly";

interface ChartPoint {
  key: string;
  label: string;
  worth: number;
}

/**
 * Buckets the recorded snapshots for the Home chart.
 * shortcut: balances are recorded once per month, so daily/weekly views group
 * those monthly points by their bucket (a finer split needs per-day records).
 */
export const bucketedNetWorth = (
  accounts: Account[],
  snapshots: Snapshots,
  granularity: ChartGranularity,
): ChartPoint[] => {
  const months = Object.keys(snapshots).sort();
  const buckets = new Map<string, { label: string; worth: number }>();
  for (const m of months) {
    const [y, mm] = m.split("-");
    const d = new Date(Number(y), Number(mm) - 1, 1);
    let key: string;
    let label: string;
    switch (granularity) {
      case "yearly": {
        key = y;
        label = y;
        break;
      }
      case "weekly": {
        // Week number of the month's first day; monthly points land in that week.
        const jan1 = new Date(Number(y), 0, 1);
        const week = Math.ceil(((d.getTime() - jan1.getTime()) / 86400000 + jan1.getDay() + 1) / 7);
        key = `${y}-W${week}`;
        label = `W${week} ${y.slice(2)}`;
        break;
      }
      case "daily": {
        key = `${m}-01`;
        label = new Intl.DateTimeFormat("en", { day: "numeric", month: "short" }).format(d);
        break;
      }
      default: {
        key = m;
        label = new Intl.DateTimeFormat("en", { month: "short", year: "2-digit" }).format(d);
        break;
      }
    }
    // Later months win within a bucket (yearly: the year's latest recorded month).
    buckets.set(key, { label, worth: netWorth(accounts, snapshots[m]) });
  }
  return [...buckets.entries()]
    .map(([key, v]) => ({ key, label: v.label, worth: v.worth }))
    .sort((a, b) => a.key.localeCompare(b.key));
};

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

/** Currency symbol per code — one place to extend. */
const symbols: Record<string, string> = {
  USD: "$", CAD: "CA$", GBP: "£", EUR: "€", CHF: "CHF", SEK: "kr", PLN: "zł", CNY: "CN¥", INR: "₹",
};

export const currencySymbol = (code: string): string => symbols[code] ?? `${code} `;

/** Amounts show a currency suffix everywhere except the US dollar. */
export const currencySuffix = (code: string): string =>
  code === "USD" ? "" : ` ${code}`;

export const freeAccountLimit = 5;
export const canAddAccount = (accounts: Account[], premium: boolean): boolean =>
  premium || accounts.length < freeAccountLimit;

/** Type options for the dialog; keeps an existing type listed after a country switch. */
export const typeOptionsFor = (country: Country, current?: string): string[] => {
  const types = [...assetTypes(country), ...debtTypes()];
  return current && !types.includes(current) ? [...types, current] : types;
};

/** Asset/debt groups so the picker answers "what does this type mean?" at a glance. */
export const typeGroups = (
  country: Country,
  current?: string,
): Array<{ label: string; options: string[] }> => {
  const assets = assetTypes(country);
  const debts = debtTypes();
  // An existing foreign type (country switch) joins the group it belongs to.
  const groups = [
    {
      label: "Assets ▲",
      options: current && !assets.includes(current) && !debts.includes(current)
        ? [...assets, current]
        : assets,
    },
    {
      label: "Debts ▼",
      options: current && !assets.includes(current) && !debts.includes(current)
        ? [...debts, current]
        : debts,
    },
  ];
  if (current && !debts.includes(current) && !isDebt(current) && !groups[0].options.includes(current)) {
    groups[0].options = [...groups[0].options, current];
  }
  return groups;
};