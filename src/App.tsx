import { useEffect, useState } from "react";
import { CalendarDays, Home, Landmark, Settings, Target, TrendingUp } from "lucide-react";
import { StoreProvider, useStore } from "@/store";
import SetupPage from "@/pages/Setup";
import Dashboard from "@/pages/Dashboard";
import Accounts from "@/pages/Accounts";
import UpdatePage from "@/pages/Update";
import History from "@/pages/History";
import Plan from "@/pages/Plan";
import SettingsPage from "@/pages/Settings";
import { currentMonth } from "@/calc";

type Tab = "home" | "accounts" | "history" | "plan" | "settings";

const nav: Array<{ id: Tab; label: string; icon: typeof Home }> = [
  { id: "home", label: "Home", icon: Home },
  { id: "accounts", label: "Accounts", icon: Landmark },
  { id: "history", label: "History", icon: CalendarDays },
  { id: "plan", label: "Retire Plan", icon: Target },
  { id: "settings", label: "Settings", icon: Settings },
];
const AppInner = () => {
  const { configured, state, t } = useStore();
  const [tab, setTab] = useState<Tab>("home");
  /** Month being updated, or null when browsing tabs. */
  const [updatingMonth, setUpdatingMonth] = useState<string | null>(null);

  // Apply the chosen theme to the document root (light/dark tokens in index.css).
  useEffect(() => {
    document.documentElement.classList.toggle("dark", state.theme === "dark");
  }, [state.theme]);

  const closeUpdate = () => {
    setUpdatingMonth(null);
    // Pop our history entry so the browser stack stays balanced (iOS back-swipe).
    if (window.history.state?.networthUpdate) window.history.back();
  };

  const openUpdate = (month: string) => {
    // Push a history entry so the iOS back-swipe / browser Back exits the update.
    window.history.pushState({ networthUpdate: true }, "");
    setUpdatingMonth(month);
  };

  useEffect(() => {
    // Browser/PWA back (iOS edge-swipe) leaves the update screen without saving.
    const onPopState = () => setUpdatingMonth(null);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  if (!configured) return <SetupPage />;

  const page = updatingMonth !== null ? (
    <UpdatePage
      key={updatingMonth}
      initialMonth={updatingMonth}
      onSaved={() => { closeUpdate(); setTab("history"); }}
      onBack={closeUpdate}
    />
  ) : (
    <>
      {tab === "home" && <Dashboard />}
      {tab === "accounts" && <Accounts onUpdate={() => openUpdate(currentMonth())} />}
      {tab === "history" && (
        <History
          onRecord={() => openUpdate(currentMonth())}
          onEditMonth={(m) => openUpdate(m)}
        />
      )}
      {tab === "plan" && <Plan />}
      {tab === "settings" && <SettingsPage />}
    </>
  );

  return (
    <div className="min-h-screen md:flex">
      {/* ——— Web sidebar ——— */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-brand-100 bg-surface md:flex">
        <div className="flex items-center gap-2 px-6 py-6">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
            <TrendingUp size={18} />
          </span>
          <div>
            <p className="text-sm font-bold leading-tight text-slate-800">Net Worth</p>
            <p className="text-xs leading-tight text-brand-600">FIRE Tracker</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {nav.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { setTab(id); closeUpdate(); }}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                id === tab
                  ? "bg-brand-100 text-brand-700"
                  : "text-slate-500 hover:bg-brand-50 hover:text-brand-600"
              }`}
            >
              <Icon size={18} className={id === tab ? "text-brand-500" : "text-slate-400 group-hover:text-brand-500"} />
              {t(label)}
              <span className={`ml-auto h-5 w-1 rounded-full transition-opacity ${id === tab ? "bg-brand-500" : "opacity-0"}`} />
            </button>
          ))}
        </nav>

        <p className="border-t border-brand-100 px-6 py-4 text-xs leading-relaxed text-slate-400">
          🔒 Your data never leaves your device.
        </p>
      </aside>

      {/* ——— Content ——— */}
      <main className="mx-auto w-full max-w-3xl px-4 pb-28 pt-6 md:min-w-0 md:max-w-none md:flex-1 md:px-10 md:pb-10 md:pt-8">
        <h1 className="mb-5 text-xl font-semibold text-slate-800 md:mb-6 md:text-2xl">
          {updatingMonth !== null ? t("Monthly Update") : tab === "home" ? t("Net Worth") : t(nav.find((n) => n.id === tab)?.label ?? "")}
        </h1>
        {page}
      </main>

      {/* ——— Mobile bottom nav ——— */}
      {updatingMonth === null && (
        <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-brand-100 bg-surface md:hidden">
          {nav.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { setTab(id); closeUpdate(); }}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition-colors ${
                id === tab ? "text-brand-600" : "text-slate-400"
              }`}
            >
              <span className={`flex h-8 w-12 items-center justify-center rounded-xl ${id === tab ? "bg-brand-100" : ""}`}>
                <Icon size={18} />
              </span>
              {t(label)}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppInner />
    </StoreProvider>
  );
}
