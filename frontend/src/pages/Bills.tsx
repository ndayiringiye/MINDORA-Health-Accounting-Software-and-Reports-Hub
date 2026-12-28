import { useState } from "react";

type Bill = {
  id: number;
  number: string;
  supplier: string;
  category: string;
  amount: number;
  dueDate: string;
  status: string;
};

const initialBills: Bill[] = [
  { id: 1, number: "BILL-2026-001", supplier: "Example Printing Company", category: "Board Printing", amount: 400000, dueDate: "2026-01-20", status: "Unpaid" },
  { id: 2, number: "BILL-2026-002", supplier: "Example Venue", category: "Training Venue", amount: 150000, dueDate: "2026-01-10", status: "Overdue" },
  { id: 3, number: "BILL-2026-003", supplier: "Example Internet Provider", category: "Internet", amount: 50000, dueDate: "2026-01-05", status: "Paid" },
];

const tabs = ["All", "Draft", "Unpaid", "Overdue", "Paid"];

function formatRwf(amount: number) {
  return `RWF ${amount.toLocaleString()}`;
}

function statusClass(status: string) {
  if (status === "Paid") return "bg-teal/10 text-teal";
  if (status === "Overdue") return "bg-pink/10 text-pink";
  if (status === "Draft") return "bg-paper text-muted";
  return "bg-brand-light text-brand";
}

function addYears(date: Date, years: number) {
  return new Date(date.getFullYear() + years, date.getMonth(), date.getDate())
    .toISOString()
    .split("T")[0];
}

export default function Bills() {
  const [bills, setBills] = useState<Bill[]>(initialBills);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [supplier, setSupplier] = useState("");
  const [category, setCategory] = useState("Board Printing");
  const [amount, setAmount] = useState(0);
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState("Unpaid");

  const today = new Date();
  const minDate = addYears(today, -5);
  const maxDate = addYears(today, 20);

  const filteredBills = bills.filter((bill) => {
    const matchesTab = activeTab === "All" || bill.status === activeTab;
    const matchesSearch =
      bill.supplier.toLowerCase().includes(search.toLowerCase()) ||
      bill.number.toLowerCase().includes(search.toLowerCase()) ||
      bill.category.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  function openCreate() {
    setEditingId(null);
    setSupplier("");
    setCategory("Board Printing");
    setAmount(0);
    setDueDate("");
    setStatus("Unpaid");
    setShowForm(true);
  }

  function openEdit(bill: Bill) {
    setEditingId(bill.id);
    setSupplier(bill.supplier);
    setCategory(bill.category);
    setAmount(bill.amount);
    setDueDate(bill.dueDate);
    setStatus(bill.status);
    setShowForm(true);
  }

  function handleSave() {
    if (!supplier || !dueDate || amount <= 0) return;
    if (dueDate < minDate || dueDate > maxDate) return;

    if (editingId) {
      setBills(
        bills.map((bill) =>
          bill.id === editingId
            ? { ...bill, supplier, category, amount, dueDate, status }
            : bill
        )
      );
    } else {
      setBills([
        {
          id: Date.now(),
          number: `BILL-2026-${String(bills.length + 1).padStart(3, "0")}`,
          supplier,
          category,
          amount,
          dueDate,
          status,
        },
        ...bills,
      ]);
    }

    setShowForm(false);
    setActiveTab("All");
  }

  function handleDelete(id: number) {
    setBills(bills.filter((bill) => bill.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Bills</h1>
          <p className="mt-1 text-sm text-muted">Money MINDORA must pay suppliers in RWF</p>
        </div>
        <button onClick={openCreate} className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand">
          Create Bill
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold text-ink">{editingId ? "Edit Bill" : "Create Bill"}</h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Supplier</label>
                <input value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="Supplier name" className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                    <option>Board Printing</option>
                    <option>Training Venue</option>
                    <option>Transport</option>
                    <option>Internet</option>
                    <option>Rent</option>
                    <option>App Hosting</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                    <option>Unpaid</option>
                    <option>Draft</option>
                    <option>Overdue</option>
                    <option>Paid</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Amount (RWF)</label>
                <input type="number" min="1" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Due Date</label>
                <input type="date" min={minDate} max={maxDate} value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
                <p className="mt-1 text-xs text-muted">Maximum 5 years ago, maximum 20 years ahead.</p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="rounded-lg bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Cancel</button>
              <button onClick={handleSave} className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink">
                {editingId ? "Save Changes" : "Save Bill"}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">{selectedBill.number}</h2>
                <p className="mt-1 text-sm text-muted">{selectedBill.supplier} - {selectedBill.category}</p>
              </div>
              <button onClick={() => setSelectedBill(null)} className="rounded-lg bg-paper px-3 py-2 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Close</button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Amount</p>
                <p className="mt-1 font-bold text-ink">{formatRwf(selectedBill.amount)}</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Due Date</p>
                <p className="mt-1 font-bold text-ink">{selectedBill.dueDate}</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Status</p>
                <p className="mt-1 font-bold text-ink">{selectedBill.status}</p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <h3 className="mb-2 font-bold text-ink">Payments</h3>
                <p className="rounded-xl bg-paper p-4 text-sm text-muted">Payments for this bill will appear here from the backend.</p>
              </div>
              <div>
                <h3 className="mb-2 font-bold text-ink">Receipt</h3>
                <p className="rounded-xl bg-paper p-4 text-sm text-muted">Receipt or supplier invoice will appear here.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-brand-light hover:text-brand ${activeTab === tab ? "bg-brand-light text-brand" : "bg-paper text-muted"}`}>
                {tab}
              </button>
            ))}
          </div>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search supplier or bill" className="w-64 rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
        </div>

        {filteredBills.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No bills found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Bill</th>
                  <th className="py-3 pr-4 font-medium">Supplier</th>
                  <th className="py-3 pr-4 font-medium">Category</th>
                  <th className="py-3 pr-4 font-medium">Due Date</th>
                  <th className="py-3 pr-4 font-medium">Amount</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.map((bill) => (
                  <tr key={bill.id} onClick={() => setSelectedBill(bill)} className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper">
                    <td className="py-4 pr-4 font-semibold text-ink">{bill.number}</td>
                    <td className="py-4 pr-4 font-medium text-ink">{bill.supplier}</td>
                    <td className="py-4 pr-4 text-ink/80">{bill.category}</td>
                    <td className="py-4 pr-4 text-muted">{bill.dueDate}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">{formatRwf(bill.amount)}</td>
                    <td className="py-4 pr-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(bill.status)}`}>{bill.status}</span>
                    </td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button onClick={(e) => { e.stopPropagation(); openEdit(bill); }} className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Edit</button>
                        <button onClick={(e) => { e.stopPropagation(); handleDelete(bill.id); }} className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-pink transition hover:bg-pink hover:text-white">Delete</button>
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