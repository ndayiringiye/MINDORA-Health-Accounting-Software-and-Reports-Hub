import { NavLink } from "react-router-dom";

const menu = [
  { section: "Overview", items: [
    { label: "Dashboard", path: "/" },
    { label: "Unit Economics", path: "/unit-economics" },
  ]},
  { section: "Sales", items: [
    { label: "Invoices", path: "/invoices" },
    { label: "Contracts", path: "/contracts" },
    { label: "Board Register", path: "/boards" },
  ]},
  { section: "Purchases", items: [
    { label: "Bills", path: "/bills" },
  ]},
  { section: "Banking", items: [
    { label: "Banking", path: "/banking" },
  ]},
  { section: "Records", items: [
    { label: "Contacts", path: "/contacts" },
    { label: "Items", path: "/items" },
  ]},
  { section: "Accounting", items: [
    { label: "Accounting", path: "/accounting" },
  ]},
  { section: "Reports", items: [
    { label: "All Reports", path: "/reports" },
  ]},
];

export default function Sidebar() {
  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col bg-white px-5 py-7 text-ink">
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-lg font-bold text-white">
          M
        </div>
        <div>
          <p className="text-lg font-bold leading-none">MINDORA</p>
          <p className="mt-1 text-xs text-muted">Health Accounting</p>
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto">
        {menu.map((group) => (
          <div key={group.section}>
            <p className="mb-2 px-3 text- font-bold uppercase tracking-widest text-muted">
              {group.section}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-brand-light text-brand"
                        : "text-ink/70 hover:bg-paper hover:text-ink"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <p className="px-3 pt-6 text-xs text-muted">
        MINDORA Health
        <br />
        2026 - 2030
      </p>
    </aside>
  );
}