import { NavLink } from "react-router-dom";

const links = [
  { label: "Dashboard", path: "/" },
  { label: "Invoices", path: "/invoices" },
  { label: "Contacts", path: "/contacts" },
  { label: "Contracts", path: "/contracts" },
  { label: "Board Register", path: "/boards" },
  { label: "Bills", path: "/bills" },
  { label: "Banking", path: "/banking" },
  { label: "Items", path: "/items" },
  { label: "Accounting", path: "/accounting" },
  { label: "Reports", path: "/reports" },
  { label: "Unit Economics", path: "/unit-economics" },
];

export default function Sidebar() {
  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col bg-[#111827] px-4 py-6 text-white">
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

      <nav className="mt-10 flex-1 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === "/"}
            className={({ isActive }) =>
              `block rounded-xl px-4 py-3 text-sm font-medium transition hover:bg-white/10 hover:text-white ${
                isActive ? "bg-[#6D5DF6] text-white" : "text-white/70"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 pt-5">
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