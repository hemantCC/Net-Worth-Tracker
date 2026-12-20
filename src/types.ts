export type Country = "us" | "ca" | "eu";

export interface Account {
  id: string;
  name: string;
  type: string;
}

/** Ready-made account types per country (US/CA per plan.md; EU per Phase 6). */
export const accountTypes = {
  us: ["Checking", "Savings", "Brokerage", "401(k)", "IRA", "Roth IRA", "HSA", "Home", "Vehicle", "Other asset"],
  ca: ["Checking", "Savings", "GIC", "RRSP", "TFSA", "FHSA", "Home", "Vehicle", "Other asset"],
  eu: ["Checking", "Savings", "Brokerage", "Pension", "ETF / Mutual funds", "Home", "Vehicle", "Other asset"],
  debts: ["Credit card", "Mortgage", "Student loan", "Car loan", "Line of credit", "Other debt"],
} as const;

export const countryInfo: Record<Country, { label: string; flag: string; currencyCode: string }> = {
  us: { label: "United States", flag: "🇺🇸", currencyCode: "USD" },
  ca: { label: "Canada", flag: "🇨🇦", currencyCode: "CAD" },
  eu: { label: "Europe", flag: "🇪🇺", currencyCode: "EUR" },
};

/** Cycle order for the Settings country switch. */
export const countryOrder: Country[] = ["us", "ca", "eu"];

export const allTypes = (country: Country): string[] => [
  ...accountTypes[country],
  ...accountTypes.debts,
];

export const isDebt = (type: string): boolean =>
  (accountTypes.debts as readonly string[]).includes(type);

/** month "YYYY-MM" -> accountId -> balance (positive numbers). */
export type Snapshots = Record<string, Record<string, number>>;

export interface AppState {
  country: Country;
  currencyCode: string;
  yearlyExpenses: number;
  premium: boolean;
  setupDone: boolean;
  withdrawalRate: number;
  inflation: number;
  accounts: Account[];
  snapshots: Snapshots;
}

/** Long-run average inflation per region, used as the editable default. */
export const defaultInflation: Record<Country, number> = { us: 0.03, ca: 0.025, eu: 0.02 };
export const defaultWithdrawalRate = 0.04;

export const initialState: AppState = {
  country: "us",
  currencyCode: "USD",
  yearlyExpenses: 0,
  premium: false,
  setupDone: false,
  withdrawalRate: defaultWithdrawalRate,
  inflation: defaultInflation.us,
  accounts: [],
  snapshots: {},
};

export const isConfigured = (s: AppState): boolean => s.setupDone;
