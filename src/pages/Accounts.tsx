import { useMemo, useState } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Button, Card, Dialog, Input, Select } from "@/ui/primitives";
import { useStore } from "@/store";
import { canAddAccount, currencySuffix, money, typeOptionsFor } from "@/calc";
import { isDebt, type Account } from "@/types";

const columnHelper = createColumnHelper<Account>();

export default function Accounts() {
  const { state, addAccount, updateAccount, removeAccount } = useStore();
  const suffix = currencySuffix(state.currencyCode);
  const [editing, setEditing] = useState<Account | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);

  const openAdd = () => {
    if (!canAddAccount(state.accounts, state.premium)) {
      setPaywallOpen(true);
      return;
    }
    setEditing(null);
    setDialogOpen(true);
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
          <Button variant="ghost" size="sm" onClick={() => { setEditing(row.original); setDialogOpen(true); }}>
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
          <table className="w-full text-sm">            <thead>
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
                    onClick={() => { setEditing(row.original); setDialogOpen(true); }}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3">{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Button size="lg" className="mt-4 w-full" onClick={openAdd}>Add account</Button>

      <AccountDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        account={editing}
        onSave={(name, type) => {
          if (editing) updateAccount(editing.id, name, type);
          else addAccount(name, type);
          setDialogOpen(false);
        }}
        onDelete={editing ? () => { removeAccount(editing.id); setDialogOpen(false); } : undefined}
      />

      <PaywallDialog
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        onUpgrade={() => setPaywallOpen(false)}
      />
    </div>
  );
}

const AccountDialog = ({ open, onClose, account, onSave, onDelete }: {
  open: boolean;
  onClose: () => void;
  account: Account | null;
  onSave: (name: string, type: string) => void;
  onDelete?: () => void;
}) => {
  const { state } = useStore();
  const [name, setName] = useState(account?.name ?? "");
  const types = typeOptionsFor(state.country, account?.type);
  const [type, setType] = useState(account?.type ?? types[0]);
  const key = account?.id ?? (open ? "new" : "closed"); // reset fields per dialog open
  return (
    <Dialog key={key} open={open} onClose={onClose} title={account ? "Edit account" : "Add account"}>
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Name</label>
          {/* No autoFocus: opening the dialog shouldn't pop the mobile keyboard. */}
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Type</label>
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            {types.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </div>
        <div className="flex justify-between gap-2 pt-2">
          {onDelete && (
            <Button variant="ghost" className="text-red-500" onClick={onDelete}>Delete</Button>
          )}
          <div className="ml-auto flex gap-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button disabled={!name.trim()} onClick={() => onSave(name.trim(), type)}>Save</Button>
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
