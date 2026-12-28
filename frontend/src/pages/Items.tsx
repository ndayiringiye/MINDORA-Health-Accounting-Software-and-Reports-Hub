import { useState } from "react";

type Item = {
  id: number;
  name: string;
  type: string;
  price: number;
  unit: string;
  status: string;
};

const initialItems: Item[] = [
  { id: 1, name: "Inshuti Mindora Board Game", type: "Product", price: 50000, unit: "per board", status: "Active" },
  { id: 2, name: "Mental Health Training - Small", type: "Service", price: 750000, unit: "per day", status: "Active" },
  { id: 3, name: "Mental Health Training - Large", type: "Service", price: 15000, unit: "per participant per day", status: "Active" },
  { id: 4, name: "Package 1 - App + Training + Board Games", type: "Package", price: 1500000, unit: "per year", status: "Active" },
  { id: 5, name: "Package 2 - App + Training", type: "Package", price: 1000000, unit: "per year", status: "Active" },
  { id: 6, name: "Package 3 - App Only", type: "Package", price: 500000, unit: "per year", status: "Active" },
];

const tabs = ["All", "Product", "Service", "Package", "Active", "Inactive"];

function formatRwf(amount: number) {
  return `RWF ${amount.toLocaleString()}`;
}

export default function Items() {
  const [items, setItems] = useState<Item[]>(initialItems);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<Item | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState("Product");
  const [price, setPrice] = useState(0);
  const [unit, setUnit] = useState("per board");
  const [status, setStatus] = useState("Active");

  const filtered = items.filter((item) => {
    const matchesTab = activeTab === "All" || item.type === activeTab || item.status === activeTab;
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  function openCreate() {
    setEditingId(null); setName(""); setType("Product"); setPrice(0);
    setUnit("per board"); setStatus("Active"); setShowForm(true);
  }

  function openEdit(item: Item) {
    setEditingId(item.id); setName(item.name); setType(item.type); setPrice(item.price);
    setUnit(item.unit); setStatus(item.status); setShowForm(true);
  }

  function handleSave() {
    if (!name || price <= 0) return;
    if (editingId) {
      setItems(items.map((item) => item.id === editingId ? { ...item, name, type, price, unit, status } : item));
    } else {
      setItems([{ id: Date.now(), name, type, price, unit, status }, ...items]);
    }
    setShowForm(false); setActiveTab("All");
  }

  function handleDelete(id: number) {
    setItems(items.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Items</h1>
          <p className="mt-1 text-sm text-muted">Products, services and packages MINDORA sells in RWF</p>
        </div>
        <button onClick={openCreate} className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand">Create Item</button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold text-ink">{editingId ? "Edit Item" : "Create Item"}</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Item Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Item name" className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Type</label>
                  <select value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                    <option>Product</option><option>Service</option><option>Package</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                    <option>Active</option><option>Inactive</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Price (RWF)</label>
                  <input type="number" min="1" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Unit</label>
                  <select value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                    <option>per board</option>
                    <option>per day</option>
                    <option>per participant per day</option>
                    <option>per participant per year</option>
                    <option>per year</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="rounded-lg bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Cancel</button>
              <button onClick={handleSave} className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink">{editingId ? "Save Changes" : "Save Item"}</button>
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">{selected.name}</h2>
                <p className="mt-1 text-sm text-muted">{selected.type} - {selected.unit}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg bg-paper px-3 py-2 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Close</button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-paper p-4"><p className="text-xs text-muted">Price</p><p className="mt-1 font-bold text-ink">{formatRwf(selected.price)}</p></div>
              <div className="rounded-xl bg-paper p-4"><p className="text-xs text-muted">Unit</p><p className="mt-1 font-bold text-ink">{selected.unit}</p></div>
              <div className="rounded-xl bg-paper p-4"><p className="text-xs text-muted">Status</p><p className="mt-1 font-bold text-ink">{selected.status}</p></div>
            </div>
            <p className="mt-6 rounded-xl bg-paper p-4 text-sm text-muted">Invoices and contracts using this item will appear here from the backend.</p>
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
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search item" className="w-64 rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
        </div>

        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No items found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Item</th>
                  <th className="py-3 pr-4 font-medium">Type</th>
                  <th className="py-3 pr-4 font-medium">Price</th>
                  <th className="py-3 pr-4 font-medium">Unit</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id} onClick={() => setSelected(item)} className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper">
                    <td className="py-4 pr-4 font-semibold text-ink">{item.name}</td>
                    <td className="py-4 pr-4"><span className="rounded-full bg-brand-light px-3 py-1 text-xs font-semibold text-brand">{item.type}</span></td>
                    <td className="py-4 pr-4 font-semibold text-ink">{formatRwf(item.price)}</td>
                    <td className="py-4 pr-4 text-muted">{item.unit}</td>
                    <td className="py-4 pr-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.status === "Active" ? "bg-teal/10 text-teal" : "bg-paper text-muted"}`}>{item.status}</span></td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button onClick={(e) => { e.stopPropagation(); openEdit(item); }} className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Edit</button>
                        <button onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }} className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-pink transition hover:bg-pink hover:text-white">Delete</button>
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