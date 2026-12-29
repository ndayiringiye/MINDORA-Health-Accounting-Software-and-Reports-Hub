import { useState } from "react";

type Transfer = {
  id: number;
  date: string;
  from: string;
  to: string;
  reference: string;
  amount: number;
  status: string;
};

const initialTransfers: Transfer[] = [
  { id: 1, date: "2026-01-15", from: "Bank Account", to: "Mobile Money", reference: "TRF-001", amount: 100000, status: "Completed" },
  { id: 2, date: "2026-01-16", from: "Mobile Money", to: "Cash", reference: "TRF-002", amount: 30000, status: "Completed" },
  { id: 3, date: "2026-01-17", from: "Bank Account", to: "Cash", reference: "TRF-003", amount: 50000, status: "Pending" },
];

const filters = ["All", "Completed", "Pending", "Cancelled"];
const accounts = ["Bank Account", "Mobile Money", "Cash"];

function formatRWF(amount: number) {
  return `RWF ${amount.toLocaleString()}`;
}

function addYears(date: Date, years: number) {
  return new Date(date.getFullYear() + years, date.getMonth(), date.getDate())
    .toISOString()
    .split("T")[0];
}

export default function Transfers() {
  const [transfers, setTransfers] = useState(initialTransfers);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<Transfer | null>(null);

  const [date, setDate] = useState("");
  const [from, setFrom] = useState("Bank Account");
  const [to, setTo] = useState("Mobile Money");
  const [amount, setAmount] = useState(0);
  const [status, setStatus] = useState("Pending");

  const today = new Date();
  const minDate = addYears(today, -5);
  const maxDate = addYears(today, 20);

  const visible = transfers.filter((transfer) => {
    const matchesFilter = filter === "All" || transfer.status === filter;
    const matchesSearch =
      transfer.reference.toLowerCase().includes(search.toLowerCase()) ||
      transfer.from.toLowerCase().includes(search.toLowerCase()) ||
      transfer.to.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  function openCreate() {
    setEditingId(null);
    setDate("");
    setFrom("Bank Account");
    setTo("Mobile Money");
    setAmount(0);
    setStatus("Pending");
    setShowForm(true);
  }

  function openEdit(transfer: Transfer) {
    setEditingId(transfer.id);
    setDate(transfer.date);
    setFrom(transfer.from);
    setTo(transfer.to);
    setAmount(transfer.amount);
    setStatus(transfer.status);
    setShowForm(true);
  }

  function saveTransfer() {
    if (!date || amount <= 0 || from === to || date < minDate || date > maxDate) return;

    if (editingId) {
      setTransfers(
        transfers.map((transfer) =>
          transfer.id === editingId
            ? { ...transfer, date, from, to, amount, status }
            : transfer
        )
      );
    } else {
      setTransfers([
        {
          id: Date.now(),
          date,
          from,
          to,
          reference: `TRF-${String(transfers.length + 1).padStart(3, "0")}`,
          amount,
          status,
        },
        ...transfers,
      ]);
    }

    setShowForm(false);
    setFilter("All");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Transfers</h1>
          <p className="mt-1 text-sm text-muted">
            Move money between Bank, Mobile Money and Cash in RWF
          </p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand"
        >
          Create Transfer
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {accounts.map((account) => {
          const moneyIn = transfers
            .filter((t) => t.to === account && t.status === "Completed")
            .reduce((sum, t) => sum + t.amount, 0);
          const moneyOut = transfers
            .filter((t) => t.from === account && t.status === "Completed")
            .reduce((sum, t) => sum + t.amount, 0);

          return (
            <div key={account} className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
              <p className="text-sm text-muted">{account}</p>
              <p className="mt-2 text-xl font-bold text-ink">
                {formatRWF(moneyIn - moneyOut)}
              </p>
              <p className="mt-1 text-xs text-muted">Net transfer movement</p>
            </div>
          );
        })}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold text-ink">
              {editingId ? "Edit Transfer" : "Create Transfer"}
            </h2>

            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">From</label>
                  <select
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  >
                    {accounts.map((account) => (
                      <option key={account}>{account}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">To</label>
                  <select
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  >
                    {accounts.map((account) => (
                      <option key={account}>{account}</option>
                    ))}
                  </select>
                </div>
              </div>

              {from === to && (
                <p className="rounded-lg bg-pink/10 px-4 py-3 text-sm font-medium text-pink">
                  From and To must be different accounts.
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
                    <option>Pending</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
                  </select>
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
                onClick={saveTransfer}
                className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink"
              >
                {editingId ? "Save Changes" : "Save Transfer"}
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
                <h2 className="text-xl font-bold text-ink">{selected.reference}</h2>
                <p className="mt-1 text-sm text-muted">
                  {selected.from} to {selected.to} - {selected.date}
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
                <p className="text-xs text-muted">Amount</p>
                <p className="mt-1 font-bold text-ink">{formatRWF(selected.amount)}</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Status</p>
                <p className="mt-1 font-bold text-ink">{selected.status}</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Date</p>
                <p className="mt-1 font-bold text-ink">{selected.date}</p>
              </div>
            </div>
            <p className="mt-6 rounded-xl bg-paper p-4 text-sm text-muted">
              Journal entry for this transfer will appear here from the backend.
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
            placeholder="Search transfer"
            className="w-64 rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
          />
        </div>

        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No transfers found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Date</th>
                  <th className="py-3 pr-4 font-medium">Reference</th>
                  <th className="py-3 pr-4 font-medium">From</th>
                  <th className="py-3 pr-4 font-medium">To</th>
                  <th className="py-3 pr-4 font-medium">Amount</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((transfer) => (
                  <tr
                    key={transfer.id}
                    onClick={() => setSelected(transfer)}
                    className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper"
                  >
                    <td className="py-4 pr-4 text-muted">{transfer.date}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">{transfer.reference}</td>
                    <td className="py-4 pr-4 text-ink/80">{transfer.from}</td>
                    <td className="py-4 pr-4 text-ink/80">{transfer.to}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">
                      {formatRWF(transfer.amount)}
                    </td>
                    <td className="py-4 pr-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          transfer.status === "Completed"
                            ? "bg-teal/10 text-teal"
                            : transfer.status === "Cancelled"
                              ? "bg-pink/10 text-pink"
                              : "bg-brand-light text-brand"
                        }`}
                      >
                        {transfer.status}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEdit(transfer);
                          }}
                          className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
                        >
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setTransfers(transfers.filter((t) => t.id !== transfer.id));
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