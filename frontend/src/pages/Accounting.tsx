import { useState } from "react";

type Account = {
  id: number;
  code: string;
  name: string;
  type: string;
  balance: number;
  status: string;
};

const initialAccounts: Account[] = [
  { id: 1, code: "1000", name: "Bank Account", type: "Asset", balance: 170000, status: "Active" },
  { id: 2, code: "1010", name: "Mobile Money", type: "Asset", balance: 50000, status: "Active" },
  { id: 3, code: "1100", name: "Accounts Receivable", type: "Asset", balance: 1250000, status: "Active" },
  { id: 4, code: "1200", name: "Board Game Inventory", type: "Asset", balance: 500000, status: "Active" },
  { id: 5, code: "2000", name: "Accounts Payable", type: "Liability", balance: 550000, status: "Active" },
  { id: 6, code: "2100", name: "Withholding Tax Payable", type: "Liability", balance: 30000, status: "Active" },
  { id: 7, code: "3000", name: "Owner Equity", type: "Equity", balance: 1000000, status: "Active" },
  { id: 8, code: "4000", name: "Board Game Sales", type: "Income", balance: 500000, status: "Active" },
  { id: 9, code: "4100", name: "Training Income", type: "Income", balance: 1350000, status: "Active" },
  { id: 10, code: "4200", name: "App Subscription Income", type: "Income", balance: 500000, status: "Active" },
  { id: 11, code: "5000", name: "Board Printing Cost", type: "Expense", balance: 400000, status: "Active" },
  { id: 12, code: "5100", name: "Training Venue Cost", type: "Expense", balance: 150000, status: "Active" },
  { id: 13, code: "5200", name: "Transport Cost", type: "Expense", balance: 30000, status: "Active" },
];

const tabs = ["All", "Asset", "Liability", "Equity", "Income", "Expense"];

function formatRwf(amount: number) {
  return `RWF ${amount.toLocaleString()}`;
}

export default function Accounting() {
  const [accounts, setAccounts] = useState<Account[]>(initialAccounts);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<Account | null>(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState("Asset");
  const [status, setStatus] = useState("Active");

  const totalByType = (accountType: string) =>
    accounts.filter((a) => a.type === accountType).reduce((sum, a) => sum + a.balance, 0);

  const filtered = accounts.filter((account) => {
    const matchesTab = activeTab === "All" || account.type === activeTab;
    const matchesSearch =
      account.name.toLowerCase().includes(search.toLowerCase()) ||
      account.code.includes(search);
    return matchesTab && matchesSearch;
  });

  function openCreate() {
    setEditingId(null); setCode(""); setName(""); setType("Asset"); setStatus("Active"); setShowForm(true);
  }

  function openEdit(account: Account) {
    setEditingId(account.id); setCode(account.code); setName(account.name);
    setType(account.type); setStatus(account.status); setShowForm(true);
  }

  function handleSave() {
    if (!code || !name) return;
    if (editingId) {
      setAccounts(accounts.map((a) => a.id === editingId ? { ...a, code, name, type, status } : a));
    } else {
      setAccounts([{ id: Date.now(), code, name, type, balance: 0, status }, ...accounts]);
    }
    setShowForm(false); setActiveTab("All");
  }

  function handleDelete(id: number) {
    setAccounts(accounts.filter((a) => a.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Accounting</h1>
          <p className="mt-1 text-sm text-muted">Chart of Accounts in RWF</p>
        </div>
        <button onClick={openCreate} className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand">Create Account</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {tabs.slice(1).map((tab) => (
          <div key={tab} className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
            <p className="text-sm text-muted">{tab}</p>
            <p className="mt-2 text-lg font-bold text-ink">{formatRwf(totalByType(tab))}</p>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold text-ink">{editingId ? "Edit Account" : "Create Account"}</h2>
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Code</label>
                  <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="1000" className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Type</label>
                  <select value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                    <option>Asset</option><option>Liability</option><option>Equity</option><option>Income</option><option>Expense</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Account Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Account name" className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                  <option>Active</option><option>Inactive</option>
                </select>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="rounded-lg bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Cancel</button>
              <button onClick={handleSave} className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink">{editingId ? "Save Changes" : "Save Account"}</button>
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">{selected.code} - {selected.name}</h2>
                <p className="mt-1 text-sm text-muted">{selected.type} account</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg bg-paper px-3 py-2 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Close</button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-paper p-4"><p className="text-xs text-muted">Type</p><p className="mt-1 font-bold text-ink">{selected.type}</p></div>
              <div className="rounded-xl bg-paper p-4"><p className="text-xs text-muted">Balance</p><p className="mt-1 font-bold text-ink">{formatRwf(selected.balance)}</p></div>
              <div className="rounded-xl bg-paper p-4"><p className="text-xs text-muted">Status</p><p className="mt-1 font-bold text-ink">{selected.status}</p></div>
            </div>
            <p className="mt-6 rounded-xl bg-paper p-4 text-sm text-muted">Journal entries for this account will appear here from the backend.</p>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-brand-light hover:text-brand ${activeTab === tab ? "bg-brand-light text-brand" : "bg-paper text-muted"}`}>{tab}</button>
            ))}
          </div>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search code or account" className="w-64 rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
        </div>

        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No accounts found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Code</th>
                  <th className="py-3 pr-4 font-medium">Account</th>
                  <th className="py-3 pr-4 font-medium">Type</th>
                  <th className="py-3 pr-4 font-medium">Balance</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((account) => (
                  <tr key={account.id} onClick={() => setSelected(account)} className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper">
                    <td className="py-4 pr-4 font-semibold text-ink">{account.code}</td>
                    <td className="py-4 pr-4 font-medium text-ink">{account.name}</td>
                    <td className="py-4 pr-4"><span className="rounded-full bg-brand-light px-3 py-1 text-xs font-semibold text-brand">{account.type}</span></td>
                    <td className="py-4 pr-4 font-semibold text-ink">{formatRwf(account.balance)}</td>
                    <td className="py-4 pr-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${account.status === "Active" ? "bg-teal/10 text-teal" : "bg-paper text-muted"}`}>{account.status}</span></td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button onClick={(e) => { e.stopPropagation(); openEdit(account); }} className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Edit</button>
                        <button onClick={(e) => { e.stopPropagation(); handleDelete(account.id); }} className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-pink transition hover:bg-pink hover:text-white">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}