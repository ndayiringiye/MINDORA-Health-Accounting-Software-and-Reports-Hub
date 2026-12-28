import { useState } from "react";

type Contract = {
  id: number;
  number: string;
  customer: string;
  packageType: string;
  tier: string;
  value: number;
  startDate: string;
  endDate: string;
  status: string;
};

const initialContracts: Contract[] = [
  { id: 1, number: "CON-2026-001", customer: "Example School", packageType: "Package 1 - App + Training + Board Games", tier: "Small", value: 1500000, startDate: "2026-01-01", endDate: "2026-12-31", status: "Active" },
  { id: 2, number: "CON-2026-002", customer: "Example NGO", packageType: "Package 2 - App + Training", tier: "Small", value: 1000000, startDate: "2026-01-01", endDate: "2026-12-31", status: "Active" },
  { id: 3, number: "CON-2026-003", customer: "Example Corporate", packageType: "Package 3 - App Only", tier: "Large", value: 3000000, startDate: "2025-01-01", endDate: "2025-12-31", status: "Expired" },
];

const tabs = ["All", "Draft", "Active", "Expired", "Cancelled"];

function formatRwf(amount: number) {
  return `RWF ${amount.toLocaleString()}`;
}

function statusClass(status: string) {
  if (status === "Active") return "bg-teal/10 text-teal";
  if (status === "Expired") return "bg-pink/10 text-pink";
  if (status === "Cancelled") return "bg-paper text-muted";
  return "bg-brand-light text-brand";
}

function addYears(date: Date, years: number) {
  return new Date(date.getFullYear() + years, date.getMonth(), date.getDate())
    .toISOString()
    .split("T")[0];
}

export default function Contracts() {
  const [contracts, setContracts] = useState<Contract[]>(initialContracts);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [customer, setCustomer] = useState("");
  const [packageType, setPackageType] = useState("Package 1 - App + Training + Board Games");
  const [tier, setTier] = useState("Small");
  const [value, setValue] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("Active");

  const today = new Date();
  const minStartDate = addYears(today, -5);
  const maxStartDate = addYears(today, 20);
  const minEndDate = startDate || minStartDate;
  const maxEndDate = startDate ? addYears(new Date(startDate), 20) : maxStartDate;

  const filteredContracts = contracts.filter((contract) => {
    const matchesTab = activeTab === "All" || contract.status === activeTab;
    const matchesSearch =
      contract.customer.toLowerCase().includes(search.toLowerCase()) ||
      contract.number.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  function openCreate() {
    setEditingId(null);
    setCustomer("");
    setPackageType("Package 1 - App + Training + Board Games");
    setTier("Small");
    setValue(0);
    setStartDate("");
    setEndDate("");
    setStatus("Active");
    setShowForm(true);
  }

  function openEdit(contract: Contract) {
    setEditingId(contract.id);
    setCustomer(contract.customer);
    setPackageType(contract.packageType);
    setTier(contract.tier);
    setValue(contract.value);
    setStartDate(contract.startDate);
    setEndDate(contract.endDate);
    setStatus(contract.status);
    setShowForm(true);
  }

  function handleSave() {
    if (!customer || !startDate || !endDate || value <= 0) return;
    if (startDate < minStartDate || startDate > maxStartDate) return;
    if (endDate < minEndDate || endDate > maxEndDate) return;

    if (editingId) {
      setContracts(
        contracts.map((contract) =>
          contract.id === editingId
            ? { ...contract, customer, packageType, tier, value, startDate, endDate, status }
            : contract
        )
      );
    } else {
      setContracts([
        {
          id: Date.now(),
          number: `CON-2026-${String(contracts.length + 1).padStart(3, "0")}`,
          customer,
          packageType,
          tier,
          value,
          startDate,
          endDate,
          status,
        },
        ...contracts,
      ]);
    }

    setShowForm(false);
    setActiveTab("All");
  }

  function handleDelete(id: number) {
    setContracts(contracts.filter((contract) => contract.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Contracts</h1>
          <p className="mt-1 text-sm text-muted">Package 1, Package 2 and Package 3 contracts in RWF</p>
        </div>
        <button onClick={openCreate} className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand">
          Create Contract
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="max-h- w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold text-ink">{editingId ? "Edit Contract" : "Create Contract"}</h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Customer</label>
                <input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Organisation name" className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Package</label>
                <select value={packageType} onChange={(e) => setPackageType(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                  <option>Package 1 - App + Training + Board Games</option>
                  <option>Package 2 - App + Training</option>
                  <option>Package 3 - App Only</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Tier</label>
                  <select value={tier} onChange={(e) => setTier(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                    <option>Small</option>
                    <option>Large</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                    <option>Active</option>
                    <option>Draft</option>
                    <option>Expired</option>
                    <option>Cancelled</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Contract Value (RWF)</label>
                <input type="number" min="1" value={value} onChange={(e) => setValue(Number(e.target.value))} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Start Date</label>
                  <input
                    type="date"
                    min={minStartDate}
                    max={maxStartDate}
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setEndDate("");
                    }}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  />
                  <p className="mt-1 text-xs text-muted">Maximum 5 years ago, maximum 20 years ahead.</p>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">End Date</label>
                  <input
                    type="date"
                    min={minEndDate}
                    max={maxEndDate}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  />
                  <p className="mt-1 text-xs text-muted">After start date, maximum 20 years.</p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="rounded-lg bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Cancel</button>
              <button onClick={handleSave} className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink">
                {editingId ? "Save Changes" : "Save Contract"}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedContract && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="max-h- w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">{selectedContract.number}</h2>
                <p className="mt-1 text-sm text-muted">{selectedContract.customer} - {selectedContract.packageType}</p>
              </div>
              <button onClick={() => setSelectedContract(null)} className="rounded-lg bg-paper px-3 py-2 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Close</button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Value</p>
                <p className="mt-1 font-bold text-ink">{formatRwf(selectedContract.value)}</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Tier</p>
                <p className="mt-1 font-bold text-ink">{selectedContract.tier}</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Status</p>
                <p className="mt-1 font-bold text-ink">{selectedContract.status}</p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <h3 className="mb-2 font-bold text-ink">Period</h3>
                <p className="rounded-xl bg-paper p-4 text-sm text-muted">{selectedContract.startDate} to {selectedContract.endDate}</p>
              </div>
              <div>
                <h3 className="mb-2 font-bold text-ink">Invoices</h3>
                <p className="rounded-xl bg-paper p-4 text-sm text-muted">Invoices for this contract will appear here from the backend.</p>
              </div>
              <div>
                <h3 className="mb-2 font-bold text-ink">Training Sessions</h3>
                <p className="rounded-xl bg-paper p-4 text-sm text-muted">Training sessions for this contract will appear here.</p>
              </div>
              <div>
                <h3 className="mb-2 font-bold text-ink">Board Games</h3>
                <p className="rounded-xl bg-paper p-4 text-sm text-muted">Boards allocated under this contract will appear here.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-brand-light hover:text-brand ${activeTab === tab ? "bg-brand-light text-brand" : "bg-paper text-muted"}`}>
                {tab}
              </button>
            ))}
          </div>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customer or contract" className="w-64 rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
        </div>

        {filteredContracts.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No contracts found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Contract</th>
                  <th className="py-3 pr-4 font-medium">Customer</th>
                  <th className="py-3 pr-4 font-medium">Package</th>
                  <th className="py-3 pr-4 font-medium">Tier</th>
                  <th className="py-3 pr-4 font-medium">End Date</th>
                  <th className="py-3 pr-4 font-medium">Value</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredContracts.map((contract) => (
                  <tr key={contract.id} onClick={() => setSelectedContract(contract)} className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper">
                    <td className="py-4 pr-4 font-semibold text-ink">{contract.number}</td>
                    <td className="py-4 pr-4 font-medium text-ink">{contract.customer}</td>
                    <td className="py-4 pr-4 text-ink/80">{contract.packageType}</td>
                    <td className="py-4 pr-4 text-ink/80">{contract.tier}</td>
                    <td className="py-4 pr-4 text-muted">{contract.endDate}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">{formatRwf(contract.value)}</td>
                    <td className="py-4 pr-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(contract.status)}`}>{contract.status}</span>
                    </td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button onClick={(e) => { e.stopPropagation(); openEdit(contract); }} className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Edit</button>
                        <button onClick={(e) => { e.stopPropagation(); handleDelete(contract.id); }} className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-pink transition hover:bg-pink hover:text-white">Delete</button>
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