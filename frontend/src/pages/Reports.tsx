import { useState } from "react";

type Report = {
  id: number;
  name: string;
  category: string;
  description: string;
  amount: number;
  period: string;
};

const initialReports: Report[] = [
  { id: 1, name: "Profit and Loss", category: "Financial", description: "Income minus expenses", amount: 1770000, period: "2026" },
  { id: 2, name: "Balance Sheet", category: "Financial", description: "Assets, liabilities and equity", amount: 1970000, period: "2026" },
  { id: 3, name: "Cash Flow", category: "Financial", description: "Money in minus money out", amount: 170000, period: "2026" },
  { id: 4, name: "Accounts Receivable Aging", category: "Sales", description: "Unpaid invoices by age", amount: 1250000, period: "2026" },
  { id: 5, name: "Accounts Payable Aging", category: "Purchases", description: "Unpaid bills by age", amount: 550000, period: "2026" },
  { id: 6, name: "Sales by Package", category: "Sales", description: "Package 1, Package 2 and Package 3 sales", amount: 2350000, period: "2026" },
  { id: 7, name: "Board Register Report", category: "Boards", description: "In stock, allocated, sold and damaged boards", amount: 200000, period: "2026" },
  { id: 8, name: "Withholding Tax Report", category: "Tax", description: "RRA withholding tax payable", amount: 30000, period: "2026" },
];

const tabs = ["All", "Financial", "Sales", "Purchases", "Boards", "Tax"];
const years = ["2026", "2027", "2028", "2029", "2030"];

function formatRwf(amount: number) {
  return `RWF ${amount.toLocaleString()}`;
}

export default function Reports() {
  const [activeTab, setActiveTab] = useState("All");
  const [year, setYear] = useState("2026");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Report | null>(null);

  const filtered = initialReports.filter((report) => {
    const matchesTab = activeTab === "All" || report.category === activeTab;
    const matchesSearch = report.name.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Reports</h1>
          <p className="mt-1 text-sm text-muted">Financial reports in RWF, 2026 to 2030</p>
        </div>
        <select value={year} onChange={(e) => setYear(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
          {years.map((y) => <option key={y}>{y}</option>)}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Total Income {year}</p>
          <p className="mt-2 text-2xl font-bold text-teal">RWF 2,350,000</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Total Expenses {year}</p>
          <p className="mt-2 text-2xl font-bold text-pink">RWF 580,000</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Net Profit {year}</p>
          <p className="mt-2 text-2xl font-bold text-ink">RWF 1,770,000</p>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="max-h- w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">{selected.name}</h2>
                <p className="mt-1 text-sm text-muted">{selected.category} - {year} - {selected.description}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg bg-paper px-3 py-2 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Close</button>
            </div>

            <div className="mt-6 rounded-xl bg-paper p-4">
              <p className="text-xs text-muted">Total</p>
              <p className="mt-1 text-2xl font-bold text-ink">{formatRwf(selected.amount)}</p>
            </div>

            <div className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between rounded-xl bg-paper p-4 transition hover:bg-brand-light">
                <span className="text-muted">Board Game Sales</span>
                <span className="font-semibold text-ink">RWF 500,000</span>
              </div>
              <div className="flex justify-between rounded-xl bg-paper p-4 transition hover:bg-brand-light">
                <span className="text-muted">Training Income</span>
                <span className="font-semibold text-ink">RWF 1,350,000</span>
              </div>
              <div className="flex justify-between rounded-xl bg-paper p-4 transition hover:bg-brand-light">
                <span className="text-muted">App Subscription Income</span>
                <span className="font-semibold text-ink">RWF 500,000</span>
              </div>
              <div className="flex justify-between rounded-xl bg-paper p-4 transition hover:bg-brand-light">
                <span className="text-muted">Total Expenses</span>
                <span className="font-semibold text-pink">RWF 580,000</span>
              </div>
            </div>

            <p className="mt-6 rounded-xl bg-paper p-4 text-sm text-muted">
              Full report data will come from the backend. Export to PDF and Excel will be added later.
            </p>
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
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search report" className="w-64 rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
        </div>

        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No reports found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Report</th>
                  <th className="py-3 pr-4 font-medium">Category</th>
                  <th className="py-3 pr-4 font-medium">Description</th>
                  <th className="py-3 pr-4 font-medium">Year</th>
                  <th className="py-3 font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((report) => (
                  <tr key={report.id} onClick={() => setSelected(report)} className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper">
                    <td className="py-4 pr-4 font-semibold text-ink">{report.name}</td>
                    <td className="py-4 pr-4"><span className="rounded-full bg-brand-light px-3 py-1 text-xs font-semibold text-brand">{report.category}</span></td>
                    <td className="py-4 pr-4 text-muted">{report.description}</td>
                    <td className="py-4 pr-4 text-muted">{year}</td>
                    <td className="py-4 font-semibold text-ink">{formatRwf(report.amount)}</td>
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