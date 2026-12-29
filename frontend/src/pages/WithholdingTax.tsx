import { useState } from "react";

type WithholdingTaxRecord = {
  id: number;
  date: string;
  supplier: string;
  reference: string;
  category: string;
  grossAmount: number;
  rate: number;
  status: string;
};

const initialRecords: WithholdingTaxRecord[] = [
  {
    id: 1,
    date: "2026-01-16",
    supplier: "Example Printing Company",
    reference: "BILL-2026-001",
    category: "Services",
    grossAmount: 400000,
    rate: 3,
    status: "Deducted",
  },
  {
    id: 2,
    date: "2026-01-10",
    supplier: "Example Venue",
    reference: "BILL-2026-002",
    category: "Rent",
    grossAmount: 150000,
    rate: 15,
    status: "Remitted",
  },
  {
    id: 3,
    date: "2026-01-20",
    supplier: "Example Consultant",
    reference: "BILL-2026-004",
    category: "Professional Services",
    grossAmount: 300000,
    rate: 15,
    status: "Pending",
  },
];

const categories = [
  "Services",
  "Professional Services",
  "Rent",
  "Transport",
  "Goods",
  "Other",
];

const filters = ["All", "Pending", "Deducted", "Remitted"];

function formatRWF(amount: number) {
  return `RWF ${Math.round(amount).toLocaleString()}`;
}

function addYears(date: Date, years: number) {
  return new Date(date.getFullYear() + years, date.getMonth(), date.getDate())
    .toISOString()
    .split("T")[0];
}

export default function WithholdingTax() {
  const [records, setRecords] = useState(initialRecords);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<WithholdingTaxRecord | null>(null);

  const [date, setDate] = useState("");
  const [supplier, setSupplier] = useState("");
  const [reference, setReference] = useState("");
  const [category, setCategory] = useState("Services");
  const [grossAmount, setGrossAmount] = useState(0);
  const [rate, setRate] = useState(3);
  const [status, setStatus] = useState("Pending");

  const today = new Date();
  const minDate = addYears(today, -5);
  const maxDate = addYears(today, 20);

  const visible = records.filter((record) => {
    const matchesFilter = filter === "All" || record.status === filter;
    const matchesSearch =
      record.supplier.toLowerCase().includes(search.toLowerCase()) ||
      record.reference.toLowerCase().includes(search.toLowerCase()) ||
      record.category.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  function taxAmount(record: WithholdingTaxRecord) {
    return (record.grossAmount * record.rate) / 100;
  }

  function netPayable(record: WithholdingTaxRecord) {
    return record.grossAmount - taxAmount(record);
  }

  const totalGross = records.reduce((sum, record) => sum + record.grossAmount, 0);
  const totalTax = records.reduce((sum, record) => sum + taxAmount(record), 0);
  const totalRemitted = records
    .filter((record) => record.status === "Remitted")
    .reduce((sum, record) => sum + taxAmount(record), 0);
  const totalPayableToRRA = totalTax - totalRemitted;

  function openCreate() {
    setEditingId(null);
    setDate("");
    setSupplier("");
    setReference("");
    setCategory("Services");
    setGrossAmount(0);
    setRate(3);
    setStatus("Pending");
    setShowForm(true);
  }

  function openEdit(record: WithholdingTaxRecord) {
    setEditingId(record.id);
    setDate(record.date);
    setSupplier(record.supplier);
    setReference(record.reference);
    setCategory(record.category);
    setGrossAmount(record.grossAmount);
    setRate(record.rate);
    setStatus(record.status);
    setShowForm(true);
  }

  function saveRecord() {
    if (
      !date ||
      date < minDate ||
      date > maxDate ||
      !supplier ||
      !reference ||
      grossAmount <= 0 ||
      rate < 0 ||
      rate > 100
    ) {
      return;
    }

    if (editingId) {
      setRecords(
        records.map((record) =>
          record.id === editingId
            ? { ...record, date, supplier, reference, category, grossAmount, rate, status }
            : record
        )
      );
    } else {
      setRecords([
        {
          id: Date.now(),
          date,
          supplier,
          reference,
          category,
          grossAmount,
          rate,
          status,
        },
        ...records,
      ]);
    }

    setShowForm(false);
    setFilter("All");
  }

  function markRemitted(record: WithholdingTaxRecord) {
    setRecords(
      records.map((item) =>
        item.id === record.id ? { ...item, status: "Remitted" } : item
      )
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Withholding Tax</h1>
          <p className="mt-1 text-sm text-muted">
            WHT deducted from suppliers and remitted to RRA, in RWF
          </p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand"
        >
          Add WHT Record
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Total Gross Amount</p>
          <p className="mt-2 text-xl font-bold text-ink">{formatRWF(totalGross)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Total WHT Deducted</p>
          <p className="mt-2 text-xl font-bold text-brand">{formatRWF(totalTax)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Remitted to RRA</p>
          <p className="mt-2 text-xl font-bold text-teal">{formatRWF(totalRemitted)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Still Payable to RRA</p>
          <p className="mt-2 text-xl font-bold text-pink">
            {formatRWF(totalPayableToRRA)}
          </p>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="max-h- w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold text-ink">
              {editingId ? "Edit WHT Record" : "Add WHT Record"}
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Supplier</label>
                <input
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  placeholder="Supplier name"
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    Bill Reference
                  </label>
                  <input
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="BILL-2026-001"
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  >
                    {categories.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    Gross Amount (RWF)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={grossAmount}
                    onChange={(e) => setGrossAmount(Number(e.target.value))}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    WHT Rate (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  />
                </div>
              </div>

              <div className="rounded-lg bg-paper px-4 py-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">WHT Amount</span>
                  <span className="font-semibold text-brand">
                    {formatRWF((grossAmount * rate) / 100)}
                  </span>
                </div>
                <div className="mt-1 flex justify-between">
                  <span className="text-muted">Net Payable to Supplier</span>
                  <span className="font-semibold text-ink">
                    {formatRWF(grossAmount - (grossAmount * rate) / 100)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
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
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  >
                    <option>Pending</option>
                    <option>Deducted</option>
                    <option>Remitted</option>
                  </select>
                </div>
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
                onClick={saveRecord}
                className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink"
              >
                {editingId ? "Save Changes" : "Save WHT Record"}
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
                <h2 className="text-xl font-bold text-ink">{selected.supplier}</h2>
                <p className="mt-1 text-sm text-muted">
                  {selected.reference} - {selected.category} - {selected.date}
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
                <p className="text-xs text-muted">Gross Amount</p>
                <p className="mt-1 font-bold text-ink">
                  {formatRWF(selected.grossAmount)}
                </p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">WHT ({selected.rate}%)</p>
                <p className="mt-1 font-bold text-brand">
                  {formatRWF(taxAmount(selected))}
                </p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Net Payable</p>
                <p className="mt-1 font-bold text-teal">
                  {formatRWF(netPayable(selected))}
                </p>
              </div>
            </div>

            <p className="mt-6 rounded-xl bg-paper p-4 text-sm text-muted">
              RRA filing reference and remittance proof will appear here from the backend.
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
            placeholder="Search supplier or bill"
            className="w-64 rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
          />
        </div>

        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No WHT records found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Date</th>
                  <th className="py-3 pr-4 font-medium">Supplier</th>
                  <th className="py-3 pr-4 font-medium">Reference</th>
                  <th className="py-3 pr-4 font-medium">Category</th>
                  <th className="py-3 pr-4 font-medium">Gross</th>
                  <th className="py-3 pr-4 font-medium">Rate</th>
                  <th className="py-3 pr-4 font-medium">WHT</th>
                  <th className="py-3 pr-4 font-medium">Net Payable</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((record) => (
                  <tr
                    key={record.id}
                    onClick={() => setSelected(record)}
                    className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper"
                  >
                    <td className="py-4 pr-4 text-muted">{record.date}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">{record.supplier}</td>
                    <td className="py-4 pr-4 text-muted">{record.reference}</td>
                    <td className="py-4 pr-4 text-ink/80">{record.category}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">
                      {formatRWF(record.grossAmount)}
                    </td>
                    <td className="py-4 pr-4 text-ink/80">{record.rate}%</td>
                    <td className="py-4 pr-4 font-semibold text-brand">
                      {formatRWF(taxAmount(record))}
                    </td>
                    <td className="py-4 pr-4 font-semibold text-teal">
                      {formatRWF(netPayable(record))}
                    </td>
                    <td className="py-4 pr-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          record.status === "Remitted"
                            ? "bg-teal/10 text-teal"
                            : record.status === "Deducted"
                              ? "bg-brand-light text-brand"
                              : "bg-pink/10 text-pink"
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        {record.status !== "Remitted" && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              markRemitted(record);
                            }}
                            className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-teal transition hover:bg-teal hover:text-white"
                          >
                            Remit
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEdit(record);
                          }}
                          className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
                        >
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setRecords(records.filter((item) => item.id !== record.id));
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