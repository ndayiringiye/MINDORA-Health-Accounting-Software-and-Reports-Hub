import { useState } from "react";

type PrepaidExpense = {
  id: number;
  name: string;
  supplier: string;
  category: string;
  totalAmount: number;
  startDate: string;
  endDate: string;
  monthsUsed: number;
  status: string;
};

const initialExpenses: PrepaidExpense[] = [
  {
    id: 1,
    name: "Office Rent Prepaid",
    supplier: "Example Landlord",
    category: "Rent",
    totalAmount: 1200000,
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    monthsUsed: 1,
    status: "Active",
  },
  {
    id: 2,
    name: "App Hosting Prepaid",
    supplier: "Example Hosting Company",
    category: "App Hosting",
    totalAmount: 600000,
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    monthsUsed: 1,
    status: "Active",
  },
  {
    id: 3,
    name: "Internet Prepaid",
    supplier: "Example Internet Provider",
    category: "Internet",
    totalAmount: 150000,
    startDate: "2025-10-01",
    endDate: "2025-12-31",
    monthsUsed: 3,
    status: "Completed",
  },
];

const categories = ["Rent", "App Hosting", "Internet", "Insurance", "Software", "Other"];
const filters = ["All", "Active", "Completed"];

function formatRWF(amount: number) {
  return `RWF ${Math.round(amount).toLocaleString()}`;
}

function addYears(date: Date, years: number) {
  return new Date(date.getFullYear() + years, date.getMonth(), date.getDate())
    .toISOString()
    .split("T")[0];
}

function totalMonths(startDate: string, endDate: string) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const months =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth()) +
    1;
  return Math.max(months, 1);
}

export default function PrepaidExpenses() {
  const [expenses, setExpenses] = useState(initialExpenses);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<PrepaidExpense | null>(null);

  const [name, setName] = useState("");
  const [supplier, setSupplier] = useState("");
  const [category, setCategory] = useState("Rent");
  const [totalAmount, setTotalAmount] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [monthsUsed, setMonthsUsed] = useState(0);
  const [status, setStatus] = useState("Active");

  const today = new Date();
  const minDate = addYears(today, -5);
  const maxDate = addYears(today, 20);
  const maxEndDate = startDate ? addYears(new Date(startDate), 20) : maxDate;

  const visible = expenses.filter((expense) => {
    const matchesFilter = filter === "All" || expense.status === filter;
    const matchesSearch =
      expense.name.toLowerCase().includes(search.toLowerCase()) ||
      expense.supplier.toLowerCase().includes(search.toLowerCase()) ||
      expense.category.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  function monthlyAmount(expense: PrepaidExpense) {
    return expense.totalAmount / totalMonths(expense.startDate, expense.endDate);
  }

  function usedAmount(expense: PrepaidExpense) {
    return monthlyAmount(expense) * expense.monthsUsed;
  }

  function remainingAmount(expense: PrepaidExpense) {
    return expense.totalAmount - usedAmount(expense);
  }

  const totalPrepaid = expenses.reduce((sum, expense) => sum + expense.totalAmount, 0);
  const totalUsed = expenses.reduce((sum, expense) => sum + usedAmount(expense), 0);
  const totalRemaining = expenses.reduce(
    (sum, expense) => sum + remainingAmount(expense),
    0
  );

  function openCreate() {
    setEditingId(null);
    setName("");
    setSupplier("");
    setCategory("Rent");
    setTotalAmount(0);
    setStartDate("");
    setEndDate("");
    setMonthsUsed(0);
    setStatus("Active");
    setShowForm(true);
  }

  function openEdit(expense: PrepaidExpense) {
    setEditingId(expense.id);
    setName(expense.name);
    setSupplier(expense.supplier);
    setCategory(expense.category);
    setTotalAmount(expense.totalAmount);
    setStartDate(expense.startDate);
    setEndDate(expense.endDate);
    setMonthsUsed(expense.monthsUsed);
    setStatus(expense.status);
    setShowForm(true);
  }

  function saveExpense() {
    if (
      !name ||
      !supplier ||
      totalAmount <= 0 ||
      !startDate ||
      !endDate ||
      startDate < minDate ||
      startDate > maxDate ||
      endDate < startDate ||
      endDate > maxEndDate ||
      monthsUsed < 0 ||
      monthsUsed > totalMonths(startDate, endDate)
    ) {
      return;
    }

    const finalStatus =
      monthsUsed >= totalMonths(startDate, endDate) ? "Completed" : status;

    if (editingId) {
      setExpenses(
        expenses.map((expense) =>
          expense.id === editingId
            ? {
                ...expense,
                name,
                supplier,
                category,
                totalAmount,
                startDate,
                endDate,
                monthsUsed,
                status: finalStatus,
              }
            : expense
        )
      );
    } else {
      setExpenses([
        {
          id: Date.now(),
          name,
          supplier,
          category,
          totalAmount,
          startDate,
          endDate,
          monthsUsed,
          status: finalStatus,
        },
        ...expenses,
      ]);
    }

    setShowForm(false);
    setFilter("All");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Prepaid Expenses</h1>
          <p className="mt-1 text-sm text-muted">
            Money paid in advance, used month by month in RWF
          </p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand"
        >
          Create Prepaid Expense
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Total Prepaid</p>
          <p className="mt-2 text-xl font-bold text-ink">{formatRWF(totalPrepaid)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Already Used</p>
          <p className="mt-2 text-xl font-bold text-pink">{formatRWF(totalUsed)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Remaining Prepaid</p>
          <p className="mt-2 text-xl font-bold text-teal">{formatRWF(totalRemaining)}</p>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="max-h- w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold text-ink">
              {editingId ? "Edit Prepaid Expense" : "Create Prepaid Expense"}
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Office Rent Prepaid"
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                />
              </div>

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
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  >
                    <option>Active</option>
                    <option>Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    Total Amount (RWF)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(Number(e.target.value))}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    Months Already Used
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={monthsUsed}
                    onChange={(e) => setMonthsUsed(Number(e.target.value))}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Start Date</label>
                  <input
                    type="date"
                    min={minDate}
                    max={maxDate}
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setEndDate("");
                    }}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">End Date</label>
                  <input
                    type="date"
                    min={startDate || minDate}
                    max={maxEndDate}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  />
                </div>
              </div>

              <p className="text-xs text-muted">
                Start date maximum 5 years ago and 20 years ahead. End date after start
                date, maximum 20 years.
              </p>

              {startDate && endDate && totalAmount > 0 && (
                <div className="rounded-lg bg-paper px-4 py-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted">Total Months</span>
                    <span className="font-semibold text-ink">
                      {totalMonths(startDate, endDate)}
                    </span>
                  </div>
                  <div className="mt-1 flex justify-between">
                    <span className="text-muted">Monthly Expense</span>
                    <span className="font-semibold text-ink">
                      {formatRWF(totalAmount / totalMonths(startDate, endDate))}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
              >
                Cancel
              </button>
              <button
                onClick={saveExpense}
                className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink"
              >
                {editingId ? "Save Changes" : "Save Prepaid Expense"}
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
                <h2 className="text-xl font-bold text-ink">{selected.name}</h2>
                <p className="mt-1 text-sm text-muted">
                  {selected.supplier} - {selected.category} - {selected.startDate} to{" "}
                  {selected.endDate}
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
                <p className="text-xs text-muted">Total Prepaid</p>
                <p className="mt-1 font-bold text-ink">{formatRWF(selected.totalAmount)}</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Monthly Expense</p>
                <p className="mt-1 font-bold text-ink">
                  {formatRWF(monthlyAmount(selected))}
                </p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Remaining</p>
                <p className="mt-1 font-bold text-teal">
                  {formatRWF(remainingAmount(selected))}
                </p>
              </div>
            </div>

            <p className="mt-6 rounded-xl bg-paper p-4 text-sm text-muted">
              Monthly journal entries moving prepaid expense to expense will appear here
              from the backend.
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
            placeholder="Search prepaid expense"
            className="w-64 rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
          />
        </div>

        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">
            No prepaid expenses found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Name</th>
                  <th className="py-3 pr-4 font-medium">Supplier</th>
                  <th className="py-3 pr-4 font-medium">Period</th>
                  <th className="py-3 pr-4 font-medium">Total</th>
                  <th className="py-3 pr-4 font-medium">Monthly</th>
                  <th className="py-3 pr-4 font-medium">Used</th>
                  <th className="py-3 pr-4 font-medium">Remaining</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((expense) => (
                  <tr
                    key={expense.id}
                    onClick={() => setSelected(expense)}
                    className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper"
                  >
                    <td className="py-4 pr-4 font-semibold text-ink">{expense.name}</td>
                    <td className="py-4 pr-4 text-muted">{expense.supplier}</td>
                    <td className="py-4 pr-4 text-muted">
                      {expense.startDate} to {expense.endDate}
                    </td>
                    <td className="py-4 pr-4 font-semibold text-ink">
                      {formatRWF(expense.totalAmount)}
                    </td>
                    <td className="py-4 pr-4 text-ink/80">
                      {formatRWF(monthlyAmount(expense))}
                    </td>
                    <td className="py-4 pr-4 text-pink">{formatRWF(usedAmount(expense))}</td>
                    <td className="py-4 pr-4 font-semibold text-teal">
                      {formatRWF(remainingAmount(expense))}
                    </td>
                    <td className="py-4 pr-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          expense.status === "Active"
                            ? "bg-teal/10 text-teal"
                            : "bg-paper text-muted"
                        }`}
                      >
                        {expense.status}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEdit(expense);
                          }}
                          className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
                        >
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpenses(expenses.filter((item) => item.id !== expense.id));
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