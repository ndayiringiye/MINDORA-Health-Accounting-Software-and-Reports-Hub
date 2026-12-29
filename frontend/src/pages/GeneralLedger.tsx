import { useState } from "react";

type LedgerLine = {
  id: number;
  date: string;
  entry: string;
  account: string;
  description: string;
  debit: number;
  credit: number;
};

const lines: LedgerLine[] = [
  {
    id: 1,
    date: "2026-01-15",
    entry: "JE-2026-001",
    account: "1000 - Bank Account",
    description: "Payment received from Example Corporate",
    debit: 600000,
    credit: 0,
  },
  {
    id: 2,
    date: "2026-01-15",
    entry: "JE-2026-001",
    account: "1100 - Accounts Receivable",
    description: "Payment received from Example Corporate",
    debit: 0,
    credit: 600000,
  },
  {
    id: 3,
    date: "2026-01-16",
    entry: "JE-2026-002",
    account: "5000 - Board Printing Cost",
    description: "Board printing cost",
    debit: 400000,
    credit: 0,
  },
  {
    id: 4,
    date: "2026-01-16",
    entry: "JE-2026-002",
    account: "2000 - Accounts Payable",
    description: "Board printing cost",
    debit: 0,
    credit: 400000,
  },
  {
    id: 5,
    date: "2026-01-17",
    entry: "JE-2026-003",
    account: "1100 - Accounts Receivable",
    description: "Training income",
    debit: 150000,
    credit: 0,
  },
  {
    id: 6,
    date: "2026-01-17",
    entry: "JE-2026-003",
    account: "4100 - Training Income",
    description: "Training income",
    debit: 0,
    credit: 150000,
  },
];

const accounts = [
  "All Accounts",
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

function formatRWF(amount: number) {
  return `RWF ${amount.toLocaleString()}`;
}

function addYears(date: Date, years: number) {
  return new Date(date.getFullYear() + years, date.getMonth(), date.getDate())
    .toISOString()
    .split("T")[0];
}

export default function GeneralLedger() {
  const [account, setAccount] = useState("All Accounts");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selected, setSelected] = useState<LedgerLine | null>(null);

  const today = new Date();
  const minDate = addYears(today, -5);
  const maxDate = addYears(today, 20);

  const visible = lines.filter((line) => {
    const matchesAccount = account === "All Accounts" || line.account === account;
    const matchesSearch =
      line.entry.toLowerCase().includes(search.toLowerCase()) ||
      line.description.toLowerCase().includes(search.toLowerCase()) ||
      line.account.toLowerCase().includes(search.toLowerCase());
    const matchesFrom = !fromDate || line.date >= fromDate;
    const matchesTo = !toDate || line.date <= toDate;
    return matchesAccount && matchesSearch && matchesFrom && matchesTo;
  });

  let runningBalance = 0;
  const visibleWithBalance = visible.map((line) => {
    runningBalance += line.debit - line.credit;
    return { ...line, balance: runningBalance };
  });

  const totalDebit = visible.reduce((sum, line) => sum + line.debit, 0);
  const totalCredit = visible.reduce((sum, line) => sum + line.credit, 0);

  function clearFilters() {
    setAccount("All Accounts");
    setSearch("");
    setFromDate("");
    setToDate("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">General Ledger</h1>
        <p className="mt-1 text-sm text-muted">
          Every posted debit and credit line in RWF, filterable by account and date
        </p>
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
          <p className="text-sm text-muted">Balance</p>
          <p className="mt-2 text-xl font-bold text-brand">
            {formatRWF(totalDebit - totalCredit)}
          </p>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">{selected.entry}</h2>
                <p className="mt-1 text-sm text-muted">
                  {selected.account} - {selected.date}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg bg-paper px-3 py-2 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
              >
                Close
              </button>
            </div>
            <p className="mt-6 rounded-xl bg-paper p-4 text-sm text-muted">
              {selected.description}
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Debit</p>
                <p className="mt-1 font-bold text-ink">{formatRWF(selected.debit)}</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Credit</p>
                <p className="mt-1 font-bold text-ink">{formatRWF(selected.credit)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white p-5">
        <div className="mb-5 grid gap-3 md:grid-cols-5">
          <select
            value={account}
            onChange={(e) => setAccount(e.target.value)}
            className="rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand md:col-span-2"
          >
            {accounts.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <input
            type="date"
            min={minDate}
            max={maxDate}
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
          />
          <input
            type="date"
            min={fromDate || minDate}
            max={maxDate}
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
          />
          <button
            onClick={clearFilters}
            className="rounded-lg bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
          >
            Clear Filters
          </button>
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search entry, account or description"
          className="mb-5 w-full max-w-md rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
        />

        {visibleWithBalance.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No ledger lines found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Date</th>
                  <th className="py-3 pr-4 font-medium">Entry</th>
                  <th className="py-3 pr-4 font-medium">Account</th>
                  <th className="py-3 pr-4 font-medium">Description</th>
                  <th className="py-3 pr-4 font-medium">Debit</th>
                  <th className="py-3 pr-4 font-medium">Credit</th>
                  <th className="py-3 font-medium">Balance</th>
                </tr>
              </thead>
              <tbody>
                {visibleWithBalance.map((line) => (
                  <tr
                    key={line.id}
                    onClick={() => setSelected(line)}
                    className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper"
                  >
                    <td className="py-4 pr-4 text-muted">{line.date}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">{line.entry}</td>
                    <td className="py-4 pr-4 font-medium text-ink">{line.account}</td>
                    <td className="py-4 pr-4 text-muted">{line.description}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">
                      {line.debit ? formatRWF(line.debit) : "-"}
                    </td>
                    <td className="py-4 pr-4 font-semibold text-ink">
                      {line.credit ? formatRWF(line.credit) : "-"}
                    </td>
                    <td className="py-4 font-semibold text-brand">
                      {formatRWF(line.balance)}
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