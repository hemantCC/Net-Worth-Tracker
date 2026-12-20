export interface Account {
  id: string;
  name: string;
  type: string;
}

/** Shared debt types across all countries. */
export const debtTypesList = ["Credit card", "Mortgage", "Student loan", "Car loan", "Line of credit", "Other debt"];

const genericEuAssets = ["Savings", "Brokerage", "Pension", "ETF / Mutual funds", "Home", "Vehicle", "Other asset"];

export interface CountryConfig {
  label: string;
  flag: string;
  currencyCode: string;
  /** Long-run average inflation, default for the calculation assumptions. */
  inflation: number;
  assetTypes: string[];
}

/**
 * shortcut: one currency + generic asset list per country; refine lists per
 * user feedback instead of pre-translating every account type.
 */
export const countries = {
  us: { label: "United States", flag: "🇺🇸", currencyCode: "USD", inflation: 0.03,
    assetTypes: ["Savings", "Brokerage", "401(k)", "IRA", "Roth IRA", "HSA", "Home", "Vehicle", "Other asset"] },
  ca: { label: "Canada", flag: "🇨🇦", currencyCode: "CAD", inflation: 0.025,
    assetTypes: ["Savings", "GIC", "RRSP", "TFSA", "FHSA", "Home", "Vehicle", "Other asset"] },
  // Top-10 European countries
  uk: { label: "United Kingdom", flag: "🇬🇧", currencyCode: "GBP", inflation: 0.025,
    assetTypes: ["Savings", "Brokerage", "ISA", "SIPP", "Pension", "ETF / Mutual funds", "Home", "Vehicle", "Other asset"] },
  de: { label: "Germany", flag: "🇩🇪", currencyCode: "EUR", inflation: 0.02, assetTypes: genericEuAssets },
  fr: { label: "France", flag: "🇫🇷", currencyCode: "EUR", inflation: 0.02, assetTypes: genericEuAssets },
  it: { label: "Italy", flag: "🇮🇹", currencyCode: "EUR", inflation: 0.02, assetTypes: genericEuAssets },
  es: { label: "Spain", flag: "🇪🇸", currencyCode: "EUR", inflation: 0.02, assetTypes: genericEuAssets },
  nl: { label: "Netherlands", flag: "🇳🇱", currencyCode: "EUR", inflation: 0.02, assetTypes: genericEuAssets },
  be: { label: "Belgium", flag: "🇧🇪", currencyCode: "EUR", inflation: 0.02, assetTypes: genericEuAssets },
  ch: { label: "Switzerland", flag: "🇨🇭", currencyCode: "CHF", inflation: 0.01, assetTypes: genericEuAssets },
  se: { label: "Sweden", flag: "🇸🇪", currencyCode: "SEK", inflation: 0.02, assetTypes: genericEuAssets },
  pl: { label: "Poland", flag: "🇵🇱", currencyCode: "PLN", inflation: 0.03, assetTypes: genericEuAssets },
  // Asia
  cn: { label: "China", flag: "🇨🇳", currencyCode: "CNY", inflation: 0.02,
    assetTypes: ["Savings", "Brokerage", "Pension", "Housing fund", "Home", "Vehicle", "Other asset"] },
  in: { label: "India", flag: "🇮🇳", currencyCode: "INR", inflation: 0.05,
    assetTypes: ["Savings", "Brokerage", "EPF", "PPF", "NPS", "Fixed deposit (FD)", "Mutual funds", "Home", "Vehicle", "Other asset"] },
} as const satisfies Record<string, CountryConfig>;

export type Country = keyof typeof countries;
export const countryOrder: Country[] = ["us", "ca", "uk", "de", "fr", "it", "es", "nl", "be", "ch", "se", "pl", "cn", "in"];

export const assetTypes = (country: Country): string[] => [...countries[country].assetTypes];
export const debtTypes = (): string[] => [...debtTypesList];

export const isDebt = (type: string): boolean => debtTypesList.includes(type);

/** All currencies offered in Settings, alphabetical by code. */
export const supportedCurrencies = [...new Set(countryOrder.map((c) => countries[c].currencyCode))];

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
  language: "en" | "fr" | "hi" | "zh";
  theme: "light" | "dark";
  accounts: Account[];
  snapshots: Snapshots;
}

export const defaultWithdrawalRate = 0.04;

export const initialState: AppState = {
  country: "us",
  currencyCode: "USD",
  yearlyExpenses: 0,
  premium: false,
  setupDone: false,
  withdrawalRate: defaultWithdrawalRate,
  inflation: 0.03,
  language: "en",
  theme: "light",
  accounts: [],
  snapshots: {},
};

export const isConfigured = (s: AppState): boolean => s.setupDone;
