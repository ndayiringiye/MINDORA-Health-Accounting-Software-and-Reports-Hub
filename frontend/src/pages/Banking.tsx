import { useState } from "react";

type Transaction = {
  id: number;
  date: string;
  description: string;
  account: string;
  type: string;
  amount: number;
  status: string;
};

const initialTransactions: Transaction[] = [
  { id: 1, date: "2026-01-15", description: "Payment from Example Corporate", account: "Bank Account", type: "Money In", amount: 600000, status: "Reconciled" },
  { id: 2, date: "2026-01-16", description: "Board printing payment", account: "Bank Account", type: "Money Out", amount: 400000, status: "Reconciled" },
  { id: 3, date: "2026-01-17", description: "Training transport", account: "Mobile Money", type: "Money Out", amount: 30000, status: "Pending" },
];

const tabs = ["All", "Money In", "Money Out", "Reconciled", "Pending"];

function formatRwf(amount: number) {
  return `RWF ${amount.toLocaleString()}`;
}

function addYears(date: Date, years: number) {
  return new Date(date.getFullYear() + years, date.getMonth(), date.getDate()).toISOString().split("T")[0];
}

export default function Banking() {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [account, setAccount] = useState("Bank Account");
  const [type, setType] = useState("Money In");
  const [amount, setAmount] = useState(0);
  const [status, setStatus] = useState("Pending");

  const today = new Date();
  const minDate = addYears(today, -5);
  const maxDate = addYears(today, 20);

  const moneyIn = transactions.filter((t) => t.type === "Money In").reduce((sum, t) => sum + t.amount, 0);
  const moneyOut = transactions.filter((t) => t.type === "Money Out").reduce((sum, t) => sum + t.amount, 0);
  const balance = moneyIn - moneyOut;

  const filtered = transactions.filter((t) => {
    const matchesTab = activeTab === "All" || t.type === activeTab || t.status === activeTab;
    const matchesSearch = t.description.toLowerCase().includes(search.toLowerCase()) || t.account.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  function openCreate() {
    setEditingId(null); setDate(""); setDescription(""); setAccount("Bank Account");
    setType("Money In"); setAmount(0); setStatus("Pending"); setShowForm(true);
  }

  function openEdit(t: Transaction) {
    setEditingId(t.id); setDate(t.date); setDescription(t.description); setAccount(t.account);
    setType(t.type); setAmount(t.amount); setStatus(t.status); setShowForm(true);
  }

  function handleSave() {
    if (!date || !description || amount <= 0) return;
    if (date < minDate || date > maxDate) return;
    if (editingId) {
      setTransactions(transactions.map((t) => t.id === editingId ? { ...t, date, description, account, type, amount, status } : t));
    } else {
      setTransactions([{ id: Date.now(), date, description, account, type, amount, status }, ...transactions]);
    }
    setShowForm(false); setActiveTab("All");
  }

  function handleDelete(id: number) {
    setTransactions(transactions.filter((t) => t.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Banking</h1>
          <p className="mt-1 text-sm text-muted">Bank and Mobile Money transactions in RWF</p>
        </div>
        <button onClick={openCreate} className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand">Add Transaction</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Money In</p>
          <p className="mt-2 text-2xl font-bold text-teal">{formatRwf(moneyIn)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Money Out</p>
          <p className="mt-2 text-2xl font-bold text-pink">{formatRwf(moneyOut)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Balance</p>
          <p className="mt-2 text-2xl font-bold text-ink">{formatRwf(balance)}</p>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold text-ink">{editingId ? "Edit Transaction" : "Add Transaction"}</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Description</label>
                <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Payment description" className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Account</label>
                  <select value={account} onChange={(e) => setAccount(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                    <option>Bank Account</option><option>Mobile Money</option><option>Cash</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Type</label>
                  <select value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                    <option>Money In</option><option>Money Out</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Amount (RWF)</label>
                  <input type="number" min="1" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                    <option>Pending</option><option>Reconciled</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Date</label>
                <input type="date" min={minDate} max={maxDate} value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
                <p className="mt-1 text-xs text-muted">Maximum 5 years ago, maximum 20 years ahead.</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="rounded-lg bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Cancel</button>
              <button onClick={handleSave} className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink">{editingId ? "Save Changes" : "Save Transaction"}</button>
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">{selected.description}</h2>
                <p className="mt-1 text-sm text-muted">{selected.account} - {selected.date}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg bg-paper px-3 py-2 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Close</button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-paper p-4"><p className="text-xs text-muted">Type</p><p className="mt-1 font-bold text-ink">{selected.type}</p></div>
              <div className="rounded-xl bg-paper p-4"><p className="text-xs text-muted">Amount</p><p className="mt-1 font-bold text-ink">{formatRwf(selected.amount)}</p></div>
              <div className="rounded-xl bg-paper p-4"><p className="text-xs text-muted">Status</p><p className="mt-1 font-bold text-ink">{selected.status}</p></div>
            </div>
            <p className="mt-6 rounded-xl bg-paper p-4 text-sm text-muted">Linked invoice or bill will appear here from the backend.</p>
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
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transaction" className="w-64 rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
        </div>

        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No transactions found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Date</th>
                  <th className="py-3 pr-4 font-medium">Description</th>
                  <th className="py-3 pr-4 font-medium">Account</th>
                  <th className="py-3 pr-4 font-medium">Type</th>
                  <th className="py-3 pr-4 font-medium">Amount</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id} onClick={() => setSelected(t)} className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper">
                    <td className="py-4 pr-4 text-muted">{t.date}</td>
                    <td className="py-4 pr-4 font-medium text-ink">{t.description}</td>
                    <td className="py-4 pr-4 text-ink/80">{t.account}</td>
                    <td className="py-4 pr-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${t.type === "Money In" ? "bg-teal/10 text-teal" : "bg-pink/10 text-pink"}`}>{t.type}</span></td>
                    <td className="py-4 pr-4 font-semibold text-ink">{formatRwf(t.amount)}</td>
                    <td className="py-4 pr-4 text-ink/80">{t.status}</td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button onClick={(e) => { e.stopPropagation(); openEdit(t); }} className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Edit</button>
                        <button onClick={(e) => { e.stopPropagation(); handleDelete(t.id); }} className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-pink transition hover:bg-pink hover:text-white">Delete</button>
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