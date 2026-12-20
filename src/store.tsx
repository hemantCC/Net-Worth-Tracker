import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  countries, defaultWithdrawalRate, initialState, isConfigured,
  type Account, type AppState, type Country,
} from "@/types";
import { translate, type Lang } from "@/i18n";
import { currentMonth } from "@/calc";

/**
 * Single source of truth. shortcut: localStorage JSON blob, no database yet —
 * swap load/save for a real backend later; nothing outside this file persists.
 */
const STORAGE_KEY = "networth_state_v1";

const load = (): AppState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = { ...initialState, ...JSON.parse(raw) } as AppState;
    // Migration: unknown country (e.g. old "eu") falls back to a valid one.
    if (!(parsed.country in countries)) parsed.country = "us";
    parsed.currencyCode = countries[parsed.country].currencyCode;
    return parsed;
  } catch {
    return initialState; // corrupt state: start fresh rather than crash
  }
};

interface Store {
  state: AppState;
  configured: boolean;
  t: (key: string) => string;
  setup: (country: Country, yearlyExpenses: number) => void;
  setPremium: (v: boolean) => void;
  setExpenses: (v: number) => void;
  setCountry: (country: Country) => void;
  setCurrency: (code: string) => void;
  setLanguage: (lang: Lang) => void;
  setTheme: (theme: "light" | "dark") => void;
  reset: () => void;
  setWithdrawalRate: (v: number) => void;
  setInflation: (v: number) => void;
  resetAssumptions: () => void;
  addAccount: (name: string, type: string) => Account;
  updateAccount: (id: string, name: string, type: string) => void;
  setBalance: (id: string, value: number) => void;
  removeAccount: (id: string) => void;
  saveMonth: (month: string, balances: Record<string, number>) => void;
  lastBalance: (id: string) => number;
}

const StoreContext = createContext<Store | null>(null);

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AppState>(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full/unavailable: app still works, data just won't persist.
    }
  }, [state]);

  const store = useMemo<Store>(() => {
    const setStateForKey = (patch: Partial<AppState>) => setState((s) => ({ ...s, ...patch }));
    return {
      state,
      configured: isConfigured(state),
      t: (key: string) => translate(state.language, key),
      setup: (country, yearlyExpenses) =>
        setStateForKey({
          country,
          currencyCode: countries[country].currencyCode,
          yearlyExpenses,
          inflation: countries[country].inflation,
          setupDone: true,
        }),
      setPremium: (premium) => setStateForKey({ premium }),
      setExpenses: (yearlyExpenses) => setStateForKey({ yearlyExpenses }),
      setCountry: (country) =>
        setStateForKey({
          country,
          currencyCode: countries[country].currencyCode, // default, user may override
          inflation: countries[country].inflation,
        }),
      setCurrency: (currencyCode) => setStateForKey({ currencyCode }),
      setLanguage: (language) => setStateForKey({ language }),
      setTheme: (theme) => setStateForKey({ theme }),
      reset: () => setState(initialState),
      setWithdrawalRate: (withdrawalRate) => setStateForKey({ withdrawalRate }),
      setInflation: (inflation) => setStateForKey({ inflation }),
      resetAssumptions: () =>
        setState((s) => ({
          ...s,
          withdrawalRate: defaultWithdrawalRate,
          inflation: countries[s.country].inflation,
        })),
      addAccount: (name, type): Account => {
        const account: Account = { id: crypto.randomUUID(), name, type };
        setState((s) => ({ ...s, accounts: [...s.accounts, account] }));
        return account;
      },
      /** Writes one account's balance into the current month's snapshot. */
      setBalance: (id, value) =>
        setState((s) => {
          const m = currentMonth();
          const balances = { ...(s.snapshots[m] ?? {}), [id]: Math.abs(value) };
          return { ...s, snapshots: { ...s.snapshots, [m]: balances } };
        }),
      updateAccount: (id, name, type) =>
        setState((s) => ({
          ...s,
          accounts: s.accounts.map((a) => (a.id === id ? { ...a, name, type } : a)),
        })),
      removeAccount: (id) =>
        setState((s) => ({
          ...s,
          accounts: s.accounts.filter((a) => a.id !== id),
          snapshots: Object.fromEntries(
            Object.entries(s.snapshots).map(([m, b]) => [m, Object.fromEntries(Object.entries(b).filter(([k]) => k !== id))]),
          ),
        })),
      saveMonth: (month, balances) =>
        setState((s) => ({ ...s, snapshots: { ...s.snapshots, [month]: balances } })),
      lastBalance: (id: string) => {
        const months = Object.keys(state.snapshots).sort();
        for (const m of [...months].reverse()) {
          const b = state.snapshots[m][id];
          if (b !== undefined) return b;
        }
        return 0;
      },
    };
  }, [state]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
};

export const useStore = (): Store => {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
};

export type { Account };
