import { useState } from "react";

type Invoice = {
  number: string;
  customer: string;
  type: string;
  item: string;
  amount: number;
  dueDate: string;
  status: string;
};

const initialInvoices: Invoice[] = [
  { number: "INV-2026-001", customer: "Example School", type: "School", item: "Inshuti Mindora Board Game x 10", amount: 500000, dueDate: "2026-01-15", status: "Sent" },
  { number: "INV-2026-002", customer: "Example NGO", type: "NGO", item: "Mental Health Training - 1 day", amount: 750000, dueDate: "2026-01-20", status: "Overdue" },
  { number: "INV-2026-003", customer: "Example Corporate", type: "Corporate", item: "Training - 40 participants x RWF 15,000", amount: 600000, dueDate: "2026-01-25", status: "Paid" },
];

const tabs = ["All", "Draft", "Sent", "Overdue", "Paid"];

function statusClass(status: string) {
  if (status === "Paid") return "bg-teal/10 text-teal";
  if (status === "Overdue") return "bg-pink/10 text-pink";
  if (status === "Draft") return "bg-paper text-muted";
  return "bg-brand-light text-brand";
}

function formatRwf(amount: number) {
  return `RWF ${amount.toLocaleString()}`;
}

export default function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [activeTab, setActiveTab] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [customer, setCustomer] = useState("");
  const [type, setType] = useState("School");
  const [itemType, setItemType] = useState("board");
  const [quantity, setQuantity] = useState(1);
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState("Sent");

  const unitPrice =
    itemType === "board" ? 50000 :
    itemType === "training-large" ? 15000 :
    750000;

  const total = unitPrice * quantity;

  const today = new Date();
  const minDate = today.toISOString().split("T")[0];
  const maxDate = new Date(
    today.getFullYear() + 20,
    today.getMonth(),
    today.getDate()
  ).toISOString().split("T")[0];

  const itemLabel =
    itemType === "board" ? `Inshuti Mindora Board Game x ${quantity}` :
    itemType === "training-large" ? `Training - ${quantity} participants x RWF 15,000` :
    `Mental Health Training - ${quantity} day`;

  const filteredInvoices =
    activeTab === "All" ? invoices : invoices.filter((i) => i.status === activeTab);

  function handleCreate() {
    if (!customer || !dueDate) return;
    if (dueDate < minDate || dueDate > maxDate) return;

    const newInvoice: Invoice = {
      number: `INV-2026-${String(invoices.length + 1).padStart(3, "0")}`,
      customer,
      type,
      item: itemLabel,
      amount: total,
      dueDate,
      status,
    };

    setInvoices([newInvoice, ...invoices]);
    setActiveTab("All");
    setShowForm(false);
    setCustomer("");
    setQuantity(1);
    setDueDate("");
    setStatus("Sent");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Invoices</h1>
          <p className="mt-1 text-sm text-muted">Sales invoices in RWF</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand"
        >
          Create Invoice
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold text-ink">Create Invoice</h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Customer</label>
                <input
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  placeholder="Organisation name"
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Type</label>
                  <select value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                    <option>School</option>
                    <option>NGO</option>
                    <option>Corporate</option>
                    <option>University</option>
                    <option>Hospital</option>
                    <option>Government</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                    <option>Sent</option>
                    <option>Draft</option>
                    <option>Overdue</option>
                    <option>Paid</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Due Date</label>
                <input
                  type="date"
                  min={minDate}
                  max={maxDate}
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                />
                <p className="mt-1 text-xs text-muted">From today, maximum 20 years.</p>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Item</label>
                <select value={itemType} onChange={(e) => setItemType(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                  <option value="board">Board Game - RWF 50,000 per board</option>
                  <option value="training-small">Training Small - RWF 750,000 per day</option>
                  <option value="training-large">Training Large - RWF 15,000 per participant</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">
                  {itemType === "board" ? "Number of boards" : itemType === "training-large" ? "Participants" : "Days"}
                </label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                />
              </div>

              <div className="flex items-center justify-between rounded-lg bg-paper px-4 py-3">
                <span className="text-sm text-muted">Total</span>
                <span className="font-bold text-ink">{formatRwf(total)}</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="rounded-lg bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">
                Cancel
              </button>
              <button onClick={handleCreate} className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink">
                Save Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white p-5">
        <div className="mb-5 flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-brand-light hover:text-brand ${
                activeTab === tab ? "bg-brand-light text-brand" : "bg-paper text-muted"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {filteredInvoices.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No {activeTab.toLowerCase()} invoices.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Invoice</th>
                  <th className="py-3 pr-4 font-medium">Customer</th>
                  <th className="py-3 pr-4 font-medium">Item</th>
                  <th className="py-3 pr-4 font-medium">Due Date</th>
                  <th className="py-3 pr-4 font-medium">Amount</th>
                  <th className="py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.number} className="border-b border-border transition last:border-0 hover:bg-paper">
                    <td className="py-4 pr-4 font-semibold text-ink">{invoice.number}</td>
                    <td className="py-4 pr-4">
                      <p className="font-medium text-ink">{invoice.customer}</p>
                      <p className="text-xs text-muted">{invoice.type}</p>
                    </td>
                    <td className="py-4 pr-4 text-ink/80">{invoice.item}</td>
                    <td className="py-4 pr-4 text-muted">{invoice.dueDate}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">{formatRwf(invoice.amount)}</td>
                    <td className="py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(invoice.status)}`}>
                        {invoice.status}
                      </span>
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