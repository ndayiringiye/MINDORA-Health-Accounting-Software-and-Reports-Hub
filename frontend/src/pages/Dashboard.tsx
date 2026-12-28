const kpis = [
  { label: "Revenue", value: "RWF 0", change: "This month", color: "bg-brand" },
  { label: "Outstanding Invoices", value: "RWF 0", change: "0 invoices", color: "bg-pink" },
  { label: "Outstanding Bills", value: "RWF 0", change: "0 bills", color: "bg-orange" },
  { label: "Withholding Tax", value: "RWF 0", change: "To remit to RRA", color: "bg-teal" },
];

const expenses = [
  { label: "Facilitators", value: "RWF 0", color: "bg-brand" },
  { label: "Board Materials", value: "RWF 0", color: "bg-pink" },
  { label: "Transport", value: "RWF 0", color: "bg-orange" },
  { label: "Office", value: "RWF 0", color: "bg-teal" },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">MINDORA Health overview in RWF</p>
        </div>
        <button className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white">
          Create Invoice
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-2xl bg-white p-5">
            <div className={`mb-4 h-2 w-10 rounded-full ${kpi.color}`} />
            <p className="text-sm text-muted">{kpi.label}</p>
            <p className="mt-2 text-2xl font-bold text-ink">{kpi.value}</p>
            <p className="mt-1 text-xs text-muted">{kpi.change}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-bold text-ink">Cash Flow</h2>
            <span className="rounded-lg bg-paper px-3 py-1.5 text-xs text-muted">Last 12 months</span>
          </div>
          <div className="flex h-48 items-end gap-3">
            {[35, 55, 40, 70, 50, 85, 60, 95, 65, 80, 55, 90].map((height, index) => (
              <div key={index} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="w-full rounded-t-lg bg-brand"
                  style={{ height: `${height}%` }}
                />
                <span className="text- text-muted">{index + 1}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5">
          <h2 className="mb-5 font-bold text-ink">Expenses</h2>
          <div className="space-y-4">
            {expenses.map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`h-3 w-3 rounded-full ${item.color}`} />
                  <span className="text-sm text-ink">{item.label}</span>
                </div>
                <span className="text-sm font-semibold text-ink">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-5">
        <h2 className="mb-4 font-bold text-ink">Invoices</h2>
        <p className="text-sm text-muted">No invoices yet. Create your first invoice.</p>
      </div>
    </div>
  );
}