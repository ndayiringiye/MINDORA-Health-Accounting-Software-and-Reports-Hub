import { NavLink } from "react-router-dom";

const groups = [
  {
    title: "Overview",
    links: [
      { label: "Dashboard", path: "/" },
      { label: "Unit Economics", path: "/unit-economics" },
    ],
  },
  {
    title: "Sales",
    links: [
      { label: "Invoices", path: "/invoices" },
      { label: "Institutional Contracts", path: "/contracts" },
      { label: "Board Game Register", path: "/boards" },
    ],
  },
  {
    title: "Purchases",
    links: [{ label: "Bills", path: "/bills" }],
  },
  {
    title: "Banking",
    links: [
      { label: "Payments", path: "/banking" },
      { label: "Transfers", path: "/banking/transfers" },
      { label: "Bank Import", path: "/banking/import" },
    ],
  },
  {
    title: "Records",
    links: [
      { label: "Contacts", path: "/contacts" },
      { label: "Items and Inventory", path: "/items" },
    ],
  },
  {
    title: "Accounting",
    links: [
      { label: "Chart of Accounts", path: "/accounting" },
      { label: "Journal Entries", path: "/accounting/journal-entries" },
      { label: "General Ledger", path: "/accounting/general-ledger" },
      { label: "Prepaid Expenses", path: "/accounting/prepaid-expenses" },
      { label: "Depreciation", path: "/accounting/depreciation" },
      { label: "Withholding Tax", path: "/accounting/withholding-tax" },
    ],
  },
  {
    title: "Reports",
    links: [{ label: "All Reports", path: "/reports" }],
  },
];

export default function Sidebar() {
  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col overflow-y-auto bg-[#111827] px-4 py-6 text-white">
      <div className="flex items-center gap-3 px-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#6D5DF6] text-2xl font-bold">
          +
        </div>
        <div>
          <p className="text-lg font-bold leading-tight">MINDORA Health</p>
          <p className="text-xs leading-tight text-white/60">
            Internal Accounting System
          </p>
        </div>
      </div>

      <nav className="mt-8 flex-1 space-y-6">
        {groups.map((group) => (
          <div key={group.title}>
            <p className="px-4 text- font-bold uppercase tracking-widest text-white/40">
              {group.title}
            </p>

            <div className="mt-2 space-y-1">
              {group.links.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end
                  className={({ isActive }) =>
                    `block rounded-xl px-4 py-2.5 text-sm font-medium transition hover:bg-white/10 hover:text-white ${
                      isActive ? "bg-[#6D5DF6] text-white" : "text-white/70"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-8 border-t border-white/10 pt-5">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#6D5DF6] text-sm font-bold">
            NF
          </div>
          <div>
            <p className="text-sm font-semibold">Niyonkuru Frank</p>
            <p className="text-xs text-white/60">Developer Intern</p>
          </div>
        </div>

        <button className="mt-5 w-full rounded-xl px-4 py-3 text-left text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white">
          Logout
        </button>
      </div>
    </aside>
  );
}