import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Invoices from "./pages/Invoices";
import Contacts from "./pages/Contacts";
import Contracts from "./pages/Contracts";
import Boards from "./pages/Boards";
import Bills from "./pages/Bills";
import Banking from "./pages/Banking";
import Items from "./pages/Items";
import Accounting from "./pages/Accounting";
import Reports from "./pages/Reports";
import UnitEconomics from "./pages/UnitEconomics";

function Placeholder({ title }: { title: string }) {
  return (
    <div className="rounded-2xl bg-white p-6">
      <h1 className="text-2xl font-bold text-ink">{title}</h1>
      <p className="mt-2 text-sm text-muted">Coming soon.</p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-paper">
        <Sidebar />
        <main className="min-w-0 flex-1 p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/unit-economics" element={<UnitEconomics />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/contracts" element={<Contracts />} />
            <Route path="/boards" element={<Boards />} />
            <Route path="/bills" element={<Bills />} />
            <Route path="/banking" element={<Banking />} />
            <Route path="/contacts" element={<Contacts />} />
            <Route path="/items" element={<Items />} />
            <Route path="/accounting" element={<Accounting />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}