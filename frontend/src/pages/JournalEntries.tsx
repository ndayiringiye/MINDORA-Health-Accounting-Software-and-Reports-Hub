import { useState } from "react";

type JournalEntry = {
  id: number;
  number: string;
  date: string;
  description: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  status: string;
};

const initialEntries: JournalEntry[] = [
  {
    id: 1,
    number: "JE-2026-001",
    date: "2026-01-15",
    description: "Payment received from Example Corporate",
    debitAccount: "1000 - Bank Account",
    creditAccount: "1100 - Accounts Receivable",
    amount: 600000,
    status: "Posted",
  },
  {
    id: 2,
    number: "JE-2026-002",
    date: "2026-01-16",
    description: "Board printing cost",
    debitAccount: "5000 - Board Printing Cost",
    creditAccount: "2000 - Accounts Payable",
    amount: 400000,
    status: "Posted",
  },
  {
    id: 3,
    number: "JE-2026-003",
    date: "2026-01-17",
    description: "Training income adjustment",
    debitAccount: "1100 - Accounts Receivable",
    creditAccount: "4100 - Training Income",
    amount: 150000,
    status: "Draft",
  },
];

const accounts = [
  "1000 - Bank Account",
  "1010 - Mobile Money",
  "1100 - Accounts Receivable",
  "1200 - Board Game Inventory",
  "2000 - Accounts Payable",
  "2100 - Withholding Tax Payable",
  "3000 - Owner Equity",
  "4000 - Board Game Sales",
  "4100 - Training Income",
  "4200 - App Subscription Income",
  "5000 - Board Printing Cost",
  "5100 - Training Venue Cost",
  "5200 - Transport Cost",
];

const filters = ["All", "Draft", "Posted"];

function formatRWF(amount: number) {
  return `RWF ${amount.toLocaleString()}`;
}

function addYears(date: Date, years: number) {
  return new Date(date.getFullYear() + years, date.getMonth(), date.getDate())
    .toISOString()
    .split("T")[0];
}

export default function JournalEntries() {
  const [entries, setEntries] = useState(initialEntries);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<JournalEntry | null>(null);

  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [debitAccount, setDebitAccount] = useState(accounts[0]);
  const [creditAccount, setCreditAccount] = useState(accounts[7]);
  const [amount, setAmount] = useState(0);
  const [status, setStatus] = useState("Draft");

  const today = new Date();
  const minDate = addYears(today, -5);
  const maxDate = addYears(today, 20);

  const visible = entries.filter((entry) => {
    const matchesFilter = filter === "All" || entry.status === filter;
    const matchesSearch =
      entry.number.toLowerCase().includes(search.toLowerCase()) ||
      entry.description.toLowerCase().includes(search.toLowerCase()) ||
      entry.debitAccount.toLowerCase().includes(search.toLowerCase()) ||
      entry.creditAccount.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const totalDebit = visible.reduce((sum, entry) => sum + entry.amount, 0);
  const totalCredit = totalDebit;

  function openCreate() {
    setEditingId(null);
    setDate("");
    setDescription("");
    setDebitAccount(accounts[0]);
    setCreditAccount(accounts[7]);
    setAmount(0);
    setStatus("Draft");
    setShowForm(true);
  }

  function openEdit(entry: JournalEntry) {
    setEditingId(entry.id);
    setDate(entry.date);
    setDescription(entry.description);
    setDebitAccount(entry.debitAccount);
    setCreditAccount(entry.creditAccount);
    setAmount(entry.amount);
    setStatus(entry.status);
    setShowForm(true);
  }

  function saveEntry() {
    if (
      !date ||
      !description ||
      amount <= 0 ||
      debitAccount === creditAccount ||
      date < minDate ||
      date > maxDate
    ) {
      return;
    }

    if (editingId) {
      setEntries(
        entries.map((entry) =>
          entry.id === editingId
            ? { ...entry, date, description, debitAccount, creditAccount, amount, status }
            : entry
        )
      );
    } else {
      setEntries([
        {
          id: Date.now(),
          number: `JE-2026-${String(entries.length + 1).padStart(3, "0")}`,
          date,
          description,
          debitAccount,
          creditAccount,
          amount,
          status,
        },
        ...entries,
      ]);
    }

    setShowForm(false);
    setFilter("All");
  }

  function postEntry(entry: JournalEntry) {
    setEntries(
      entries.map((item) =>
        item.id === entry.id ? { ...item, status: "Posted" } : item
      )
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Journal Entries</h1>
          <p className="mt-1 text-sm text-muted">
            Debit and credit entries in RWF. Reports use Posted entries only.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand"
        >
          Create Journal Entry
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Total Debit</p>
          <p className="mt-2 text-xl font-bold text-ink">{formatRWF(totalDebit)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Total Credit</p>
          <p className="mt-2 text-xl font-bold text-ink">{formatRWF(totalCredit)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Difference</p>
          <p className="mt-2 text-xl font-bold text-teal">
            {formatRWF(totalDebit - totalCredit)}
          </p>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="max-h- w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold text-ink">
              {editingId ? "Edit Journal Entry" : "Create Journal Entry"}
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Description</label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What happened?"
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Debit Account</label>
                <select
                  value={debitAccount}
                  onChange={(e) => setDebitAccount(e.target.value)}
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                >
                  {accounts.map((account) => (
                    <option key={account}>{account}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Credit Account</label>
                <select
                  value={creditAccount}
                  onChange={(e) => setCreditAccount(e.target.value)}
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                >
                  {accounts.map((account) => (
                    <option key={account}>{account}</option>
                  ))}
                </select>
              </div>

              {debitAccount === creditAccount && (
                <p className="rounded-lg bg-pink/10 px-4 py-3 text-sm font-medium text-pink">
                  Debit and Credit must be different accounts.
                </p>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    Amount (RWF)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  >
                    <option>Draft</option>
                    <option>Posted</option>
                  </select>
                </div>
              </div>

              <div className="rounded-lg bg-paper px-4 py-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Total Debit</span>
                  <span className="font-semibold text-ink">{formatRWF(amount)}</span>
                </div>
                <div className="mt-1 flex justify-between">
                  <span className="text-muted">Total Credit</span>
                  <span className="font-semibold text-ink">{formatRWF(amount)}</span>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Date</label>
                <input
                  type="date"
                  min={minDate}
                  max={maxDate}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                />
                <p className="mt-1 text-xs text-muted">
                  Maximum 5 years ago, maximum 20 years ahead.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
              >
                Cancel
              </button>
              <button
                onClick={saveEntry}
                className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink"
              >
                {editingId ? "Save Changes" : "Save Entry"}
              </button>
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">{selected.number}</h2>
                <p className="mt-1 text-sm text-muted">
                  {selected.description} - {selected.date} - {selected.status}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg bg-paper px-3 py-2 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
              >
                Close
              </button>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted">
                    <th className="py-3 pr-4 font-medium">Account</th>
                    <th className="py-3 pr-4 font-medium">Debit</th>
                    <th className="py-3 font-medium">Credit</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border transition hover:bg-paper">
                    <td className="py-4 pr-4 font-medium text-ink">{selected.debitAccount}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">
                      {formatRWF(selected.amount)}
                    </td>
                    <td className="py-4 text-muted">-</td>
                  </tr>
                  <tr className="transition hover:bg-paper">
                    <td className="py-4 pr-4 font-medium text-ink">{selected.creditAccount}</td>
                    <td className="py-4 pr-4 text-muted">-</td>
                    <td className="py-4 font-semibold text-ink">
                      {formatRWF(selected.amount)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-brand-light hover:text-brand ${
                  filter === item ? "bg-brand-light text-brand" : "bg-paper text-muted"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search journal entry"
            className="w-64 rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
          />
        </div>

        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No journal entries found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Date</th>
                  <th className="py-3 pr-4 font-medium">Entry</th>
                  <th className="py-3 pr-4 font-medium">Description</th>
                  <th className="py-3 pr-4 font-medium">Debit</th>
                  <th className="py-3 pr-4 font-medium">Credit</th>
                  <th className="py-3 pr-4 font-medium">Amount</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((entry) => (
                  <tr
                    key={entry.id}
                    onClick={() => setSelected(entry)}
                    className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper"
                  >
                    <td className="py-4 pr-4 text-muted">{entry.date}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">{entry.number}</td>
                    <td className="py-4 pr-4 font-medium text-ink">{entry.description}</td>
                    <td className="py-4 pr-4 text-ink/80">{entry.debitAccount}</td>
                    <td className="py-4 pr-4 text-ink/80">{entry.creditAccount}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">
                      {formatRWF(entry.amount)}
                    </td>
                    <td className="py-4 pr-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          entry.status === "Posted"
                            ? "bg-teal/10 text-teal"
                            : "bg-brand-light text-brand"
                        }`}
                      >
                        {entry.status}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        {entry.status === "Draft" && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              postEntry(entry);
                            }}
                            className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-teal transition hover:bg-teal hover:text-white"
                          >
                            Post
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEdit(entry);
                          }}
                          className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
                        >
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEntries(entries.filter((item) => item.id !== entry.id));
                          }}
                          className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-pink transition hover:bg-pink hover:text-white"
                        >
                          Delete
                        </button>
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