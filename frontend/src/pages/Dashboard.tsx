import { Link } from "react-router-dom";

const kpis = [
  {
    label: "Total Income",
    value: "RWF 5,250,000",
    change: "+12% vs last month",
    className: "bg-[#EEEBFF]",
    iconClassName: "bg-[#6D5DF6]",
  },
  {
    label: "Total Expenses",
    value: "RWF 2,100,000",
    change: "+8% vs last month",
    className: "bg-[#FFE8EF]",
    iconClassName: "bg-[#E85D9E]",
  },
  {
    label: "Available Balance",
    value: "RWF 3,150,000",
    change: "+14% vs last month",
    className: "bg-[#E2F5F0]",
    iconClassName: "bg-[#2BB3A3]",
  },
  {
    label: "Invoices",
    value: "48",
    change: "+9% vs last month",
    className: "bg-[#EEEBFF]",
    iconClassName: "bg-[#6D5DF6]",
  },
];

const transactions = [
  {
    date: "Dec 24, 2026",
    description: "Office materials purchase",
    category: "Office Supplies",
    type: "Expense",
    amount: "-100,000",
    status: "Approved",
  },
  {
    date: "Dec 23, 2026",
    description: "Grant from Partner",
    category: "Donation",
    type: "Income",
    amount: "+500,000",
    status: "Approved",
  },
  {
    date: "Dec 22, 2026",
    description: "Internet Subscription",
    category: "Utilities",
    type: "Expense",
    amount: "-50,000",
    status: "Approved",
  },
  {
    date: "Dec 21, 2026",
    description: "Project Support",
    category: "Programs",
    type: "Income",
    amount: "+300,000",
    status: "Approved",
  },
];

const expenseCategories = [
  { label: "Office Supplies", value: "32%", color: "bg-[#6D5DF6]" },
  { label: "Transport", value: "28%", color: "bg-[#2BB3A3]" },
  { label: "Staff Salary", value: "24%", color: "bg-[#F59E4C]" },
  { label: "Programs", value: "16%", color: "bg-[#3B82F6]" },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <input
          placeholder="Search anything... (Ctrl + K)"
          className="w-full max-w-xl rounded-full border border-border bg-white px-5 py-3 text-sm outline-none transition hover:border-brand focus:border-brand"
        />

        <div className="flex items-center gap-4">
          <button className="relative rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">
            Notifications
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-pink text-xs font-bold text-white">
              3
            </span>
          </button>
          <span className="text-sm font-medium text-muted">Dec 29, 2026</span>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
            NF
          </span>
        </div>
      </div>

      <div>
        <h1 className="text-3xl font-bold text-ink">
          Welcome back, Niyonkuru Frank!
        </h1>
        <p className="mt-1 text-sm text-muted">
          Here is your financial overview for today.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className={`rounded-3xl p-5 transition hover:-translate-y-0.5 hover:shadow-lg ${kpi.className}`}
          >
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-full text-lg font-bold text-white ${kpi.iconClassName}`}
            >
              {kpi.label.charAt(0)}
            </div>
            <p className="mt-4 text-sm font-medium text-ink/70">{kpi.label}</p>
            <p className="mt-1 text-2xl font-bold text-ink">{kpi.value}</p>
            <p className="mt-2 text-xs font-medium text-teal">{kpi.change}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-3xl bg-white p-5 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-ink">Financial Overview</h2>
            <select className="rounded-lg border border-border px-3 py-2 text-sm outline-none transition hover:border-brand focus:border-brand">
              <option>Last 6 Months</option>
              <option>Last 12 Months</option>
              <option>This Year</option>
            </select>
          </div>

          <div className="mt-4 flex gap-5 text-sm">
            <span className="flex items-center gap-2 text-muted">
              <span className="h-2.5 w-2.5 rounded-full bg-brand" />
              Income
            </span>
            <span className="flex items-center gap-2 text-muted">
              <span className="h-2.5 w-2.5 rounded-full bg-pink" />
              Expense
            </span>
          </div>

          <svg viewBox="0 0 640 260" className="mt-4 w-full">
            {[40, 90, 140, 190, 230].map((y) => (
              <line
                key={y}
                x1="45"
                x2="620"
                y1={y}
                y2={y}
                stroke="#ECECF1"
                strokeWidth="1"
              />
            ))}

            <polyline
              points="55,165 150,105 245,125 340,95 445,80 590,45"
              fill="none"
              stroke="#6D5DF6"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points="55,205 150,190 245,200 340,180 445,185 590,170"
              fill="none"
              stroke="#E85D9E"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {[
              [55, 165],
              [150, 105],
              [245, 125],
              [340, 95],
              [445, 80],
              [590, 45],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#6D5DF6" />
            ))}

            <text x="545" y="35" fill="#6D5DF6" fontSize="14" fontWeight="700">
              5.25M
            </text>
            <text x="545" y="160" fill="#E85D9E" fontSize="14" fontWeight="700">
              2.10M
            </text>

            {["Jul 2026", "Aug 2026", "Sep 2026", "Oct 2026", "Nov 2026", "Dec 2026"].map(
              (month, index) => (
                <text
                  key={month}
                  x={35 + index * 105}
                  y="255"
                  fill="#8A8F98"
                  fontSize="12"
                >
                  {month}
                </text>
              )
            )}
          </svg>
        </div>

        <div className="rounded-3xl bg-white p-5">
          <h2 className="font-bold text-ink">Expense by Category</h2>

          <div className="relative mx-auto mt-6 h-48 w-48">
            <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
              <circle cx="90" cy="90" r="70" fill="none" stroke="#ECECF1" strokeWidth="28" />
              <circle
                cx="90"
                cy="90"
                r="70"
                fill="none"
                stroke="#6D5DF6"
                strokeWidth="28"
                strokeDasharray="140.7 439.8"
              />
              <circle
                cx="90"
                cy="90"
                r="70"
                fill="none"
                stroke="#2BB3A3"
                strokeWidth="28"
                strokeDasharray="123.2 439.8"
                strokeDashoffset="-140.7"
              />
              <circle
                cx="90"
                cy="90"
                r="70"
                fill="none"
                stroke="#F59E4C"
                strokeWidth="28"
                strokeDasharray="105.6 439.8"
                strokeDashoffset="-263.9"
              />
              <circle
                cx="90"
                cy="90"
                r="70"
                fill="none"
                stroke="#3B82F6"
                strokeWidth="28"
                strokeDasharray="70.4 439.8"
                strokeDashoffset="-369.5"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-2xl font-bold text-ink">2.1M</p>
              <p className="text-sm font-semibold text-muted">RWF</p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {expenseCategories.map((category) => (
              <div key={category.label} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-muted">
                  <span className={`h-2.5 w-2.5 rounded-full ${category.color}`} />
                  {category.label}
                </span>
                <span className="font-semibold text-ink">{category.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-3xl bg-white p-5 xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-bold text-ink">Recent Transactions</h2>
            <Link
              to="/banking"
              className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-ink"
            >
              View All
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Date</th>
                  <th className="py-3 pr-4 font-medium">Description</th>
                  <th className="py-3 pr-4 font-medium">Category</th>
                  <th className="py-3 pr-4 font-medium">Type</th>
                  <th className="py-3 pr-4 font-medium">Amount</th>
                  <th className="py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr
                    key={`${transaction.date}-${transaction.description}`}
                    className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper"
                  >
                    <td className="py-4 pr-4 text-muted">{transaction.date}</td>
                    <td className="py-4 pr-4 font-medium text-ink">
                      {transaction.description}
                    </td>
                    <td className="py-4 pr-4 text-muted">{transaction.category}</td>
                    <td className="py-4 pr-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          transaction.type === "Income"
                            ? "bg-teal/10 text-teal"
                            : "bg-pink/10 text-pink"
                        }`}
                      >
                        {transaction.type}
                      </span>
                    </td>
                    <td className="py-4 pr-4 font-semibold text-ink">
                      {transaction.amount}
                    </td>
                    <td className="py-4">
                      <span className="rounded-full bg-teal/10 px-3 py-1 text-xs font-semibold text-teal">
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-3xl bg-brand p-6 text-white">
          <h2 className="text-2xl font-bold">Keep your finances on track!</h2>
          <p className="mt-3 text-sm leading-6 text-white/80">
            MINDORA Health Accounting System helps you manage resources
            efficiently.
          </p>
          <Link
            to="/reports"
            className="mt-6 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand transition hover:bg-ink hover:text-white"
          >
            View Reports
          </Link>
        </div>
      </div>
    </div>
  );
}