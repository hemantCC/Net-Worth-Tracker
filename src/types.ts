export type Country = "us" | "ca";

export interface Account {
  id: string;
  name: string;
  type: string;
}

/** Ready-made account types per country (ported from the Flutter version). */
export const accountTypes = {
  us: ["Checking", "Savings", "Brokerage", "401(k)", "IRA", "Roth IRA", "HSA", "Home", "Vehicle", "Other asset"],
  ca: ["Checking", "Savings", "GIC", "RRSP", "TFSA", "FHSA", "Home", "Vehicle", "Other asset"],
  debts: ["Credit card", "Mortgage", "Student loan", "Car loan", "Line of credit", "Other debt"],
} as const;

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
  currencyCode: "USD" | "CAD";
  yearlyExpenses: number;
  premium: boolean;
  accounts: Account[];
  snapshots: Snapshots;
}

export const initialState: AppState = {
  country: "us",
  currencyCode: "USD",
  yearlyExpenses: 0,
  premium: false,
  accounts: [],
  snapshots: {},
};

export const isConfigured = (s: AppState): boolean =>
  s.yearlyExpenses > 0 || s.accounts.length > 0 || s.country !== initialState.country;
