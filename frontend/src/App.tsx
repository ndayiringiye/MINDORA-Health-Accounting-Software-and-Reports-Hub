import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Invoices from "./pages/Invoices";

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
            <Route path="/unit-economics" element={<Placeholder title="Unit Economics" />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/contracts" element={<Placeholder title="Contracts" />} />
            <Route path="/boards" element={<Placeholder title="Board Register" />} />
            <Route path="/bills" element={<Placeholder title="Bills" />} />
            <Route path="/banking" element={<Placeholder title="Banking" />} />
            <Route path="/contacts" element={<Placeholder title="Contacts" />} />
            <Route path="/items" element={<Placeholder title="Items" />} />
            <Route path="/accounting" element={<Placeholder title="Accounting" />} />
            <Route path="/reports" element={<Placeholder title="All Reports" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}