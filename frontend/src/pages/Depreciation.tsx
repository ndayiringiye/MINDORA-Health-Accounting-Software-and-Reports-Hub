import { useState } from "react";

type Asset = {
  id: number;
  name: string;
  category: string;
  purchaseDate: string;
  cost: number;
  salvageValue: number;
  usefulLifeYears: number;
  monthsUsed: number;
  status: string;
};

const initialAssets: Asset[] = [
  {
    id: 1,
    name: "Office Laptop",
    category: "Tech Equipment",
    purchaseDate: "2026-01-01",
    cost: 900000,
    salvageValue: 100000,
    usefulLifeYears: 4,
    monthsUsed: 1,
    status: "Active",
  },
  {
    id: 2,
    name: "Office Furniture",
    category: "Furniture",
    purchaseDate: "2026-01-01",
    cost: 600000,
    salvageValue: 60000,
    usefulLifeYears: 5,
    monthsUsed: 1,
    status: "Active",
  },
  {
    id: 3,
    name: "Board Game Printing Equipment",
    category: "Equipment",
    purchaseDate: "2025-01-01",
    cost: 2000000,
    salvageValue: 200000,
    usefulLifeYears: 5,
    monthsUsed: 12,
    status: "Active",
  },
];

const categories = [
  "Tech Equipment",
  "Furniture",
  "Equipment",
  "Vehicle",
  "Clinic Equipment",
  "Other",
];

const filters = ["All", "Active", "Fully Depreciated", "Disposed"];

function formatRWF(amount: number) {
  return `RWF ${Math.round(amount).toLocaleString()}`;
}

function addYears(date: Date, years: number) {
  return new Date(date.getFullYear() + years, date.getMonth(), date.getDate())
    .toISOString()
    .split("T")[0];
}

export default function Depreciation() {
  const [assets, setAssets] = useState(initialAssets);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<Asset | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Tech Equipment");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [cost, setCost] = useState(0);
  const [salvageValue, setSalvageValue] = useState(0);
  const [usefulLifeYears, setUsefulLifeYears] = useState(5);
  const [monthsUsed, setMonthsUsed] = useState(0);
  const [status, setStatus] = useState("Active");

  const today = new Date();
  const minDate = addYears(today, -20);
  const maxDate = addYears(today, 20);

  const visible = assets.filter((asset) => {
    const matchesFilter = filter === "All" || asset.status === filter;
    const matchesSearch =
      asset.name.toLowerCase().includes(search.toLowerCase()) ||
      asset.category.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  function monthlyDepreciation(asset: Asset) {
    return (asset.cost - asset.salvageValue) / (asset.usefulLifeYears * 12);
  }

  function accumulatedDepreciation(asset: Asset) {
    return Math.min(
      monthlyDepreciation(asset) * asset.monthsUsed,
      asset.cost - asset.salvageValue
    );
  }

  function netBookValue(asset: Asset) {
    return asset.cost - accumulatedDepreciation(asset);
  }

  const totalCost = assets.reduce((sum, asset) => sum + asset.cost, 0);
  const totalAccumulated = assets.reduce(
    (sum, asset) => sum + accumulatedDepreciation(asset),
    0
  );
  const totalNetBookValue = assets.reduce(
    (sum, asset) => sum + netBookValue(asset),
    0
  );

  function openCreate() {
    setEditingId(null);
    setName("");
    setCategory("Tech Equipment");
    setPurchaseDate("");
    setCost(0);
    setSalvageValue(0);
    setUsefulLifeYears(5);
    setMonthsUsed(0);
    setStatus("Active");
    setShowForm(true);
  }

  function openEdit(asset: Asset) {
    setEditingId(asset.id);
    setName(asset.name);
    setCategory(asset.category);
    setPurchaseDate(asset.purchaseDate);
    setCost(asset.cost);
    setSalvageValue(asset.salvageValue);
    setUsefulLifeYears(asset.usefulLifeYears);
    setMonthsUsed(asset.monthsUsed);
    setStatus(asset.status);
    setShowForm(true);
  }

  function saveAsset() {
    if (
      !name ||
      !purchaseDate ||
      purchaseDate < minDate ||
      purchaseDate > maxDate ||
      cost <= 0 ||
      salvageValue < 0 ||
      salvageValue >= cost ||
      usefulLifeYears <= 0 ||
      usefulLifeYears > 20 ||
      monthsUsed < 0 ||
      monthsUsed > usefulLifeYears * 12
    ) {
      return;
    }

    const finalStatus =
      monthsUsed >= usefulLifeYears * 12 ? "Fully Depreciated" : status;

    if (editingId) {
      setAssets(
        assets.map((asset) =>
          asset.id === editingId
            ? {
                ...asset,
                name,
                category,
                purchaseDate,
                cost,
                salvageValue,
                usefulLifeYears,
                monthsUsed,
                status: finalStatus,
              }
            : asset
        )
      );
    } else {
      setAssets([
        {
          id: Date.now(),
          name,
          category,
          purchaseDate,
          cost,
          salvageValue,
          usefulLifeYears,
          monthsUsed,
          status: finalStatus,
        },
        ...assets,
      ]);
    }

    setShowForm(false);
    setFilter("All");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Depreciation</h1>
          <p className="mt-1 text-sm text-muted">
            Fixed assets, accumulated depreciation and net book value in RWF
          </p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand"
        >
          Add Asset
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Total Asset Cost</p>
          <p className="mt-2 text-xl font-bold text-ink">{formatRWF(totalCost)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Accumulated Depreciation</p>
          <p className="mt-2 text-xl font-bold text-pink">
            {formatRWF(totalAccumulated)}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
          <p className="text-sm text-muted">Net Book Value</p>
          <p className="mt-2 text-xl font-bold text-teal">
            {formatRWF(totalNetBookValue)}
          </p>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="max-h- w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold text-ink">
              {editingId ? "Edit Asset" : "Add Asset"}
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Asset Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Office Laptop"
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  >
                    {categories.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  >
                    <option>Active</option>
                    <option>Fully Depreciated</option>
                    <option>Disposed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    Cost (RWF)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={cost}
                    onChange={(e) => setCost(Number(e.target.value))}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    Salvage Value (RWF)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={salvageValue}
                    onChange={(e) => setSalvageValue(Number(e.target.value))}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    Useful Life (Years)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={usefulLifeYears}
                    onChange={(e) => setUsefulLifeYears(Number(e.target.value))}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    Months Already Used
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={monthsUsed}
                    onChange={(e) => setMonthsUsed(Number(e.target.value))}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">
                  Purchase Date
                </label>
                <input
                  type="date"
                  min={minDate}
                  max={maxDate}
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                />
                <p className="mt-1 text-xs text-muted">
                  Maximum 20 years ago, maximum 20 years ahead.
                </p>
              </div>

              {cost > salvageValue && usefulLifeYears > 0 && (
                <div className="rounded-lg bg-paper px-4 py-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted">Monthly Depreciation</span>
                    <span className="font-semibold text-ink">
                      {formatRWF((cost - salvageValue) / (usefulLifeYears * 12))}
                    </span>
                  </div>
                  <div className="mt-1 flex justify-between">
                    <span className="text-muted">Annual Depreciation</span>
                    <span className="font-semibold text-ink">
                      {formatRWF((cost - salvageValue) / usefulLifeYears)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
              >
                Cancel
              </button>
              <button
                onClick={saveAsset}
                className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink"
              >
                {editingId ? "Save Changes" : "Save Asset"}
              </button>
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
                <p className="mt-1 text-sm text-muted">
                  {selected.category} - Purchased {selected.purchaseDate}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg bg-paper px-3 py-2 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
              >
                Close
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Cost</p>
                <p className="mt-1 font-bold text-ink">{formatRWF(selected.cost)}</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Accumulated Depreciation</p>
                <p className="mt-1 font-bold text-pink">
                  {formatRWF(accumulatedDepreciation(selected))}
                </p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Net Book Value</p>
                <p className="mt-1 font-bold text-teal">
                  {formatRWF(netBookValue(selected))}
                </p>
              </div>
            </div>

            <p className="mt-6 rounded-xl bg-paper p-4 text-sm text-muted">
              Monthly depreciation journal entries will appear here from the backend.
            </p>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-brand-light hover:text-brand ${
                  filter === item ? "bg-brand-light text-brand" : "bg-paper text-muted"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search asset"
            className="w-64 rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
          />
        </div>

        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No assets found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Asset</th>
                  <th className="py-3 pr-4 font-medium">Category</th>
                  <th className="py-3 pr-4 font-medium">Purchase Date</th>
                  <th className="py-3 pr-4 font-medium">Cost</th>
                  <th className="py-3 pr-4 font-medium">Monthly</th>
                  <th className="py-3 pr-4 font-medium">Accumulated</th>
                  <th className="py-3 pr-4 font-medium">Net Book Value</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((asset) => (
                  <tr
                    key={asset.id}
                    onClick={() => setSelected(asset)}
                    className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper"
                  >
                    <td className="py-4 pr-4 font-semibold text-ink">{asset.name}</td>
                    <td className="py-4 pr-4 text-muted">{asset.category}</td>
                    <td className="py-4 pr-4 text-muted">{asset.purchaseDate}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">
                      {formatRWF(asset.cost)}
                    </td>
                    <td className="py-4 pr-4 text-ink/80">
                      {formatRWF(monthlyDepreciation(asset))}
                    </td>
                    <td className="py-4 pr-4 text-pink">
                      {formatRWF(accumulatedDepreciation(asset))}
                    </td>
                    <td className="py-4 pr-4 font-semibold text-teal">
                      {formatRWF(netBookValue(asset))}
                    </td>
                    <td className="py-4 pr-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          asset.status === "Active"
                            ? "bg-teal/10 text-teal"
                            : asset.status === "Disposed"
                              ? "bg-pink/10 text-pink"
                              : "bg-paper text-muted"
                        }`}
                      >
                        {asset.status}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEdit(asset);
                          }}
                          className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
                        >
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setAssets(assets.filter((item) => item.id !== asset.id));
                          }}
                          className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-pink transition hover:bg-pink hover:text-white"
                        >
                          Delete
                        </button>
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