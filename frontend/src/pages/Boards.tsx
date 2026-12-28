import { useState } from "react";

type Board = {
  id: number;
  serial: string;
  customer: string;
  status: string;
  price: number;
  date: string;
};

const initialBoards: Board[] = [
  { id: 1, serial: "BRD-001", customer: "Example School", status: "Allocated", price: 50000, date: "2026-01-10" },
  { id: 2, serial: "BRD-002", customer: "Example NGO", status: "Sold", price: 50000, date: "2026-01-12" },
  { id: 3, serial: "BRD-003", customer: "MINDORA Stock", status: "In Stock", price: 50000, date: "2026-01-15" },
  { id: 4, serial: "BRD-004", customer: "MINDORA Stock", status: "Damaged", price: 50000, date: "2026-01-15" },
];

const tabs = ["All", "In Stock", "Allocated", "Sold", "Damaged"];

function formatRwf(amount: number) {
  return `RWF ${amount.toLocaleString()}`;
}

function statusClass(status: string) {
  if (status === "Sold") return "bg-teal/10 text-teal";
  if (status === "Damaged") return "bg-pink/10 text-pink";
  if (status === "Allocated") return "bg-brand-light text-brand";
  return "bg-yellow/20 text-ink";
}

function addYears(date: Date, years: number) {
  return new Date(date.getFullYear() + years, date.getMonth(), date.getDate())
    .toISOString()
    .split("T")[0];
}

export default function Boards() {
  const [boards, setBoards] = useState<Board[]>(initialBoards);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedBoard, setSelectedBoard] = useState<Board | null>(null);
  const [serial, setSerial] = useState("");
  const [customer, setCustomer] = useState("");
  const [status, setStatus] = useState("In Stock");
  const [date, setDate] = useState("");

  const today = new Date();
  const minDate = addYears(today, -5);
  const maxDate = addYears(today, 20);

  const filteredBoards = boards.filter((board) => {
    const matchesTab = activeTab === "All" || board.status === activeTab;
    const matchesSearch =
      board.serial.toLowerCase().includes(search.toLowerCase()) ||
      board.customer.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  function openCreate() {
    setEditingId(null);
    setSerial("");
    setCustomer("MINDORA Stock");
    setStatus("In Stock");
    setDate("");
    setShowForm(true);
  }

  function openEdit(board: Board) {
    setEditingId(board.id);
    setSerial(board.serial);
    setCustomer(board.customer);
    setStatus(board.status);
    setDate(board.date);
    setShowForm(true);
  }

  function handleSave() {
    if (!serial || !customer || !date) return;
    if (date < minDate || date > maxDate) return;

    if (editingId) {
      setBoards(
        boards.map((board) =>
          board.id === editingId
            ? { ...board, serial, customer, status, date }
            : board
        )
      );
    } else {
      setBoards([
        { id: Date.now(), serial, customer, status, price: 50000, date },
        ...boards,
      ]);
    }

    setShowForm(false);
    setActiveTab("All");
  }

  function handleDelete(id: number) {
    setBoards(boards.filter((board) => board.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Boards Game Register</h1>
          <p className="mt-1 text-sm text-muted">Inshuti Mindora Board Games at RWF 50,000 each</p>
        </div>
        <button onClick={openCreate} className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand">
          Add Board
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tabs.slice(1).map((tab) => (
          <div key={tab} className="rounded-2xl bg-white p-5 transition hover:bg-brand-light">
            <p className="text-sm text-muted">{tab}</p>
            <p className="mt-2 text-2xl font-bold text-ink">
              {boards.filter((board) => board.status === tab).length}
            </p>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold text-ink">{editingId ? "Edit Board" : "Add Board"}</h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Serial Number</label>
                <input value={serial} onChange={(e) => setSerial(e.target.value)} placeholder="BRD-005" className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Customer / Location</label>
                <input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Organisation name or MINDORA Stock" className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand">
                    <option>In Stock</option>
                    <option>Allocated</option>
                    <option>Sold</option>
                    <option>Damaged</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Date</label>
                  <input type="date" min={minDate} max={maxDate} value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
                  <p className="mt-1 text-xs text-muted">Maximum 5 years ago, maximum 20 years ahead.</p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-paper px-4 py-3">
                <span className="text-sm text-muted">Price</span>
                <span className="font-bold text-ink">RWF 50,000</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="rounded-lg bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Cancel</button>
              <button onClick={handleSave} className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink">
                {editingId ? "Save Changes" : "Save Board"}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedBoard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">{selectedBoard.serial}</h2>
                <p className="mt-1 text-sm text-muted">Inshuti Mindora Board Game - {selectedBoard.customer}</p>
              </div>
              <button onClick={() => setSelectedBoard(null)} className="rounded-lg bg-paper px-3 py-2 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Close</button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Status</p>
                <p className="mt-1 font-bold text-ink">{selectedBoard.status}</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Price</p>
                <p className="mt-1 font-bold text-ink">{formatRwf(selectedBoard.price)}</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Date</p>
                <p className="mt-1 font-bold text-ink">{selectedBoard.date}</p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <h3 className="mb-2 font-bold text-ink">History</h3>
                <p className="rounded-xl bg-paper p-4 text-sm text-muted">Movement history for this board will appear here from the backend.</p>
              </div>
              <div>
                <h3 className="mb-2 font-bold text-ink">Contract</h3>
                <p className="rounded-xl bg-paper p-4 text-sm text-muted">The contract linked to this board will appear here.</p>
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
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search serial or customer" className="w-64 rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand" />
        </div>

        {filteredBoards.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No boards found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Serial</th>
                  <th className="py-3 pr-4 font-medium">Customer / Location</th>
                  <th className="py-3 pr-4 font-medium">Date</th>
                  <th className="py-3 pr-4 font-medium">Price</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBoards.map((board) => (
                  <tr key={board.id} onClick={() => setSelectedBoard(board)} className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper">
                    <td className="py-4 pr-4 font-semibold text-ink">{board.serial}</td>
                    <td className="py-4 pr-4 font-medium text-ink">{board.customer}</td>
                    <td className="py-4 pr-4 text-muted">{board.date}</td>
                    <td className="py-4 pr-4 font-semibold text-ink">{formatRwf(board.price)}</td>
                    <td className="py-4 pr-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(board.status)}`}>{board.status}</span>
                    </td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button onClick={(e) => { e.stopPropagation(); openEdit(board); }} className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-brand-light hover:text-brand">Edit</button>
                        <button onClick={(e) => { e.stopPropagation(); handleDelete(board.id); }} className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-pink transition hover:bg-pink hover:text-white">Delete</button>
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