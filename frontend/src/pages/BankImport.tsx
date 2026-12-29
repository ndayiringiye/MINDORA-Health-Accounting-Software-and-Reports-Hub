import { useState } from "react";

type ImportedTransaction = {
  id: number;
  date: string;
  description: string;
  account: string;
  type: string;
  amount: number;
  status: string;
};

const initialTransactions: ImportedTransaction[] = [
  { id: 1, date: "2026-01-15", description: "Payment from Example Corporate", account: "Bank Account", type: "Money In", amount: 600000, status: "Matched" },
  { id: 2, date: "2026-01-16", description: "Board printing payment", account: "Bank Account", type: "Money Out", amount: 400000, status: "Matched" },
  { id: 3, date: "2026-01-17", description: "Unknown deposit", account: "Mobile Money", type: "Money In", amount: 75000, status: "Unmatched" },
];

const filters = ["All", "Matched", "Unmatched", "Money In", "Money Out"];

function formatRWF(amount: number) {
  return `RWF ${amount.toLocaleString()}`;
}

export default function BankImport() {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [account, setAccount] = useState("Bank Account");
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState<ImportedTransaction | null>(null);

  const visible = transactions.filter((transaction) => {
    const matchesFilter =
      filter === "All" || transaction.status === filter || transaction.type === filter;
    const matchesSearch =
      transaction.description.toLowerCase().includes(search.toLowerCase()) ||
      transaction.account.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  function handleFile(file: File | undefined) {
    if (!file) return;
    setFileName(file.name);
    setMessage("");
  }

  function importFile() {
    if (!fileName) {
      setMessage("Choose a CSV file first.");
      return;
    }

    const today = new Date().toISOString().split("T")[0];

    setTransactions([
      {
        id: Date.now(),
        date: today,
        description: `Imported from ${fileName}`,
        account,
        type: "Money In",
        amount: 0,
        status: "Unmatched",
      },
      ...transactions,
    ]);

    setMessage(
      "File received. Real CSV reading will be connected to the backend, then each row will appear here for matching."
    );
    setFilter("All");
  }

  function toggleMatch(transaction: ImportedTransaction) {
    setTransactions(
      transactions.map((item) =>
        item.id === transaction.id
          ? { ...item, status: item.status === "Matched" ? "Unmatched" : "Matched" }
          : item
      )
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Bank Import</h1>
        <p className="mt-1 text-sm text-muted">
          Import Bank or Mobile Money statement, then match each transaction in RWF
        </p>
      </div>

      <div className="rounded-2xl bg-white p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Account</label>
            <select
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
            >
              <option>Bank Account</option>
              <option>Mobile Money</option>
              <option>Cash</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              Statement File (CSV)
            </label>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none transition hover:border-brand focus:border-brand"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={importFile}
              className="w-full rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand"
            >
              Import Statement
            </button>
          </div>
        </div>

        {fileName && (
          <p className="mt-4 rounded-lg bg-paper px-4 py-3 text-sm text-muted">
            Selected file: <span className="font-semibold text-ink">{fileName}</span>
          </p>
        )}

        {message && (
          <p className="mt-4 rounded-lg bg-brand-light px-4 py-3 text-sm font-medium text-brand">
            {message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Imported Transactions</p>
          <p className="mt-2 text-2xl font-bold text-ink">{transactions.length}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Matched</p>
          <p className="mt-2 text-2xl font-bold text-teal">
            {transactions.filter((t) => t.status === "Matched").length}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Unmatched</p>
          <p className="mt-2 text-2xl font-bold text-pink">
            {transactions.filter((t) => t.status === "Unmatched").length}
          </p>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">{selected.description}</h2>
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
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Type</p>
                <p className="mt-1 font-bold text-ink">{selected.type}</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Amount</p>
                <p className="mt-1 font-bold text-ink">{formatRWF(selected.amount)}</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Status</p>
                <p className="mt-1 font-bold text-ink">{selected.status}</p>
              </div>
            </div>
            <p className="mt-6 rounded-xl bg-paper p-4 text-sm text-muted">
              Matching invoice, bill or transfer will appear here from the backend.
            </p>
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
            placeholder="Search imported transaction"
            className="w-64 rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
          />
        </div>

        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">
            No imported transactions found.
          </p>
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
                  <th className="py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((transaction) => (
                  <tr
                    key={transaction.id}
                    onClick={() => setSelected(transaction)}
                    className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper"
                  >
                    <td className="py-4 pr-4 text-muted">{transaction.date}</td>
                    <td className="py-4 pr-4 font-medium text-ink">
                      {transaction.description}
                    </td>
                    <td className="py-4 pr-4 text-ink/80">{transaction.account}</td>
                    <td className="py-4 pr-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          transaction.type === "Money In"
                            ? "bg-teal/10 text-teal"
                            : "bg-pink/10 text-pink"
                        }`}
                      >
                        {transaction.type}
                      </span>
                    </td>
                    <td className="py-4 pr-4 font-semibold text-ink">
                      {formatRWF(transaction.amount)}
                    </td>
                    <td className="py-4 pr-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          transaction.status === "Matched"
                            ? "bg-teal/10 text-teal"
                            : "bg-pink/10 text-pink"
                        }`}
                      >
                        {transaction.status}
                      </span>
                    </td>
                    <td className="py-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMatch(transaction);
                        }}
                        className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
                      >
                        {transaction.status === "Matched" ? "Unmatch" : "Match"}
                      </button>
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