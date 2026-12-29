import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import UnitEconomics from "./pages/UnitEconomics";
import Invoices from "./pages/Invoices";
import Contracts from "./pages/Contracts";
import Boards from "./pages/Boards";
import Bills from "./pages/Bills";
import Banking from "./pages/Banking";
import Transfers from "./pages/Transfers";
import BankImport from "./pages/BankImport";
import Contacts from "./pages/Contacts";
import Items from "./pages/Items";
import Accounting from "./pages/Accounting";
import JournalEntries from "./pages/JournalEntries";
import GeneralLedger from "./pages/GeneralLedger";
import PrepaidExpenses from "./pages/PrepaidExpenses";
import Depreciation from "./pages/Depreciation";
import WithholdingTax from "./pages/WithholdingTax";
import Reports from "./pages/Reports";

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
            <Route path="/banking/transfers" element={<Transfers />} />
            <Route path="/banking/import" element={<BankImport />} />

            <Route path="/contacts" element={<Contacts />} />
            <Route path="/items" element={<Items />} />

            <Route path="/accounting" element={<Accounting />} />
            <Route path="/accounting/journal-entries" element={<JournalEntries />} />
            <Route path="/accounting/general-ledger" element={<GeneralLedger />} />
            <Route path="/accounting/prepaid-expenses" element={<PrepaidExpenses />} />
            <Route path="/accounting/depreciation" element={<Depreciation />} />
            <Route path="/accounting/withholding-tax" element={<WithholdingTax />} />

            <Route path="/reports" element={<Reports />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}