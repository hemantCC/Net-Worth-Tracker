import { useMemo, useState } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowLeft } from "lucide-react";
import { Button, Card, Dialog, Input, Select } from "@/ui/primitives";
import { useStore } from "@/store";
import {
  canAddAccount, currencySuffix, currencySymbol, money, parseMoney, typeGroups,
} from "@/calc";
import { assetTypes, debtTypes, isDebt, type Account } from "@/types";

const columnHelper = createColumnHelper<Account>();

export default function Accounts({ onUpdate }: { onUpdate: () => void }) {
  const { state, addAccount, updateAccount, removeAccount, setBalance, lastBalance } = useStore();
  const suffix = currencySuffix(state.currencyCode);
  const [editing, setEditing] = useState<Account | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);

  const openAdd = () => {
    if (!canAddAccount(state.accounts, state.premium)) {
      setPaywallOpen(true);
      return;
    }
    setWizardOpen(true);
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", { header: "Account" }),
      columnHelper.accessor("type", {
        header: "Type",
        cell: (info) => (
          <span className={isDebt(info.getValue()) ? "text-red-500" : "text-green-600"}>
            {isDebt(info.getValue()) ? "▼ " : "▲ "}
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.display({
        id: "balance",
        header: "Balance",
        cell: ({ row }) => {
          const months = Object.keys(state.snapshots).sort();
          const b = months.length ? state.snapshots[months[months.length - 1]][row.original.id] : undefined;
          return <span className="font-semibold">{money(b ?? 0, suffix)}</span>;
        },
      }),
      columnHelper.display({
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <Button variant="ghost" size="sm" onClick={() => { setEditing(row.original); setEditOpen(true); }}>
            Edit
          </Button>
        ),
      }),
    ],
    [state.snapshots, suffix],
  );

  const table = useReactTable({ data: state.accounts, columns, getCoreRowModel: getCoreRowModel() });

  return (
    <div>
      {state.accounts.length === 0 ? (
        <Card className="mt-16 text-center text-slate-400">
          <p className="text-4xl">🏦</p>
          <p className="mt-3">No accounts yet</p>
        </Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-100 text-left text-xs text-brand-600">
                {table.getHeaderGroups().flatMap((hg) =>
                  hg.headers.map((h) => (
                    <th key={h.id} className="px-4 py-3 font-semibold">{flexRender(h.column.columnDef.header, h.getContext())}</th>
                  )),
                )}
              </tr>
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="cursor-pointer border-b border-brand-100/60 last:border-0 hover:bg-white/60"
                    onClick={() => { setEditing(row.original); setEditOpen(true); }}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3">{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Button size="lg" className="sm:flex-1" onClick={openAdd}>Add account</Button>
        {/* Monthly balance update shortcut. */}
        <Button size="lg" variant="outline" className="sm:flex-1" onClick={onUpdate}>Update balances</Button>
      </div>

      <AddAccountWizard
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onSave={(name, type, balanceText) => {
          const created = addAccount(name, type);
          if (parseMoney(balanceText) > 0) setBalance(created.id, parseMoney(balanceText));
          setWizardOpen(false);
        }}
      />

      <EditAccountDialog
        key={editOpen ? editing?.id : "closed"}
        open={editOpen}
        onClose={() => setEditOpen(false)}
        account={editing}
        onSave={(name, type, balanceText) => {
          if (editing) {
            updateAccount(editing.id, name, type);
            setBalance(editing.id, parseMoney(balanceText));
          }
          setEditOpen(false);
        }}
        onDelete={editing ? () => { removeAccount(editing.id); setEditOpen(false); } : undefined}
      />

      <PaywallDialog
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        onUpgrade={() => setPaywallOpen(false)}
      />
    </div>
  );
}

/** ——— Add flow: one question per step — Asset/Debt → type → name & balance ——— */
const AddAccountWizard = ({ open, onClose, onSave }: {
  open: boolean;
  onClose: () => void;
  onSave: (name: string, type: string, balance: string) => void;
}) => {
  const { state } = useStore();
  const [step, setStep] = useState(0);
  const [isDebtChoice, setIsDebtChoice] = useState(false);
  const [type, setType] = useState("");
  const [name, setName] = useState("");
  const [balance, setBalance] = useState("");

  const types = isDebtChoice ? debtTypes() : assetTypes(state.country);

  if (!open) return null;

  const close = () => { setStep(0); setType(""); setName(""); setBalance(""); onClose(); };

  return (
    <Dialog open={open} onClose={close} title="Add account">
      {step === 0 && (
        <div>
          <p className="mb-3 text-xs text-slate-500">Is it something you own, or something you owe?</p>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => { setIsDebtChoice(false); setStep(1); }}
              className="rounded-2xl border-2 border-green-200 bg-green-50 px-4 py-6 hover:border-green-400">
              <div className="text-3xl">▲</div>
              <div className="mt-1 font-medium text-green-700">Asset</div>
              <div className="text-xs text-green-600">I own this</div>
            </button>
            <button onClick={() => { setIsDebtChoice(true); setStep(1); }}
              className="rounded-2xl border-2 border-red-200 bg-red-50 px-4 py-6 hover:border-red-400">
              <div className="text-3xl">▼</div>
              <div className="mt-1 font-medium text-red-700">Debt</div>
              <div className="text-xs text-red-500">I owe this</div>
            </button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div>
          <div className="mb-1 flex items-center gap-2">
            <button onClick={() => setStep(0)} className="flex items-center text-xs text-brand-600 hover:underline">
              <ArrowLeft size={14} /> {isDebtChoice ? "Debt" : "Asset"}
            </button>
            <span className="text-sm font-medium">— pick the type</span>
          </div>
          <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto">
            {types.map((t) => (
              <button key={t} onClick={() => { setType(t); setStep(2); }}
                className="rounded-xl bg-brand-50 px-3 py-2.5 text-sm hover:bg-brand-100">
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <div className="mb-1 flex items-center gap-2">
            <button onClick={() => setStep(1)} className="flex items-center text-xs text-brand-600 hover:underline">
              <ArrowLeft size={14} /> {type}
            </button>
            <span className="text-sm font-medium">— last step</span>
          </div>
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Name</label>
              {/* No autoFocus: opening shouldn't pop the mobile keyboard. */}
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Savings at RBC" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Balance (optional)</label>
              <div className="flex items-center">
                <span className="mr-1 text-xs text-slate-400">{currencySymbol(state.currencyCode)} </span>
                <Input className="w-32 text-right" inputMode="decimal" placeholder="0"
                  value={balance} onChange={(e) => setBalance(e.target.value)} />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Saves as this month's balance. Leave blank to add it later in the monthly update.
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="outline" onClick={close}>Cancel</Button>
              <Button disabled={!name.trim()} onClick={() => { onSave(name.trim(), type, balance); close(); }}>
                Save
              </Button>
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
};

const EditAccountDialog = ({ open, onClose, account, onSave, onDelete }: {
  open: boolean;
  onClose: () => void;
  account: Account | null;
  onSave: (name: string, type: string, balance: string) => void;
  onDelete?: () => void;
}) => {
  const { state, lastBalance } = useStore();
  const [name, setName] = useState(account?.name ?? "");
  const groups = typeGroups(state.country, account?.type);
  const [type, setType] = useState(account?.type ?? groups[0].options[0]);
  const initialBalance = account ? lastBalance(account.id) : 0;
  const [balance, setBalance] = useState(initialBalance === 0 ? "" : initialBalance.toFixed(2));

  return (
    <Dialog open={open} onClose={onClose} title="Edit account">
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Name</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Type</label>
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            {groups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.options.map((t) => <option key={t}>{t}</option>)}
              </optgroup>
            ))}
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Balance</label>
          <div className="flex items-center">
            <span className="mr-1 text-xs text-slate-400">{currencySymbol(state.currencyCode)} </span>
            <Input className="w-32 text-right" inputMode="decimal"
              value={balance} onChange={(e) => setBalance(e.target.value)} />
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Saves as this month's balance.</p>
        </div>
        <div className="flex justify-between gap-2 pt-2">
          {onDelete && (
            <Button variant="ghost" className="text-red-500" onClick={onDelete}>Delete</Button>
          )}
          <div className="ml-auto flex gap-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button disabled={!name.trim()} onClick={() => onSave(name.trim(), type, balance)}>Save</Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
};

const PaywallDialog = ({ open, onClose, onUpgrade }: { open: boolean; onClose: () => void; onUpgrade: () => void }) => {
  const { setPremium } = useStore();
  return (
    <Dialog open={open} onClose={onClose} title="Free limit reached">
      <p className="text-sm text-slate-600">
        The free plan includes 5 accounts. Upgrade to Premium for unlimited accounts.
      </p>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>Not now</Button>
        {/* shortcut: demo unlock only; replace with Stripe/RevenueCat when billing ships. */}
        <Button onClick={() => { setPremium(true); onUpgrade(); }}>Upgrade</Button>
      </div>
    </Dialog>
  );
};
