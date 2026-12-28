import { useState } from "react";

type Contact = {
  id: number;
  name: string;
  type: string;
  tier: string;
  email: string;
  phone: string;
  balance: number;
};

const initialContacts: Contact[] = [
  { id: 1, name: "Example School", type: "School", tier: "Small", email: "school@example.com", phone: "0780000000", balance: 500000 },
  { id: 2, name: "Example NGO", type: "NGO", tier: "Small", email: "ngo@example.com", phone: "0780000001", balance: 750000 },
  { id: 3, name: "Example Corporate", type: "Corporate", tier: "Large", email: "corporate@example.com", phone: "0780000002", balance: 0 },
];

const tabs = ["All", "School", "NGO", "Corporate", "University", "Hospital", "Government"];

function formatRwf(amount: number) {
  return `RWF ${amount.toLocaleString()}`;
}

export default function Contacts() {
  const [contacts, setContacts] = useState<Contact[]>(initialContacts);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState("School");
  const [tier, setTier] = useState("Small");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const filteredContacts = contacts.filter((contact) => {
    const matchesTab = activeTab === "All" || contact.type === activeTab;
    const matchesSearch =
      contact.name.toLowerCase().includes(search.toLowerCase()) ||
      contact.email.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  function openCreate() {
    setEditingId(null);
    setName("");
    setType("School");
    setTier("Small");
    setEmail("");
    setPhone("");
    setShowForm(true);
  }

  function openEdit(contact: Contact) {
    setEditingId(contact.id);
    setName(contact.name);
    setType(contact.type);
    setTier(contact.tier);
    setEmail(contact.email);
    setPhone(contact.phone);
    setShowForm(true);
  }

  function handleSave() {
    if (!name || !email) return;

    if (editingId) {
      setContacts(
        contacts.map((contact) =>
          contact.id === editingId
            ? { ...contact, name, type, tier, email, phone }
            : contact
        )
      );
    } else {
      setContacts([
        { id: Date.now(), name, type, tier, email, phone, balance: 0 },
        ...contacts,
      ]);
    }

    setShowForm(false);
    setActiveTab("All");
  }

  function handleDelete(id: number) {
    setContacts(contacts.filter((contact) => contact.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Contacts</h1>
          <p className="mt-1 text-sm text-muted">
            Schools, NGOs, corporates, universities, hospitals and government
          </p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand"
        >
          Create Contact
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold text-ink">
              {editingId ? "Edit Contact" : "Create Contact"}
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">
                  Organisation Name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Organisation name"
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  >
                    <option>School</option>
                    <option>NGO</option>
                    <option>Corporate</option>
                    <option>University</option>
                    <option>Hospital</option>
                    <option>Government</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">Tier</label>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                  >
                    <option>Small</option>
                    <option>Large</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Phone</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0780000000"
                  className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink"
              >
                {editingId ? "Save Changes" : "Save Contact"}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="max-h- w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">{selectedContact.name}</h2>
                <p className="mt-1 text-sm text-muted">
                  {selectedContact.type} - {selectedContact.tier} - {selectedContact.email} - {selectedContact.phone}
                </p>
              </div>
              <button
                onClick={() => setSelectedContact(null)}
                className="rounded-lg bg-paper px-3 py-2 text-sm font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
              >
                Close
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Balance</p>
                <p className="mt-1 font-bold text-ink">
                  {selectedContact.balance === 0
                    ? "RWF 0 - Paid"
                    : formatRwf(selectedContact.balance)}
                </p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Tier</p>
                <p className="mt-1 font-bold text-ink">{selectedContact.tier}</p>
              </div>
              <div className="rounded-xl bg-paper p-4">
                <p className="text-xs text-muted">Type</p>
                <p className="mt-1 font-bold text-ink">{selectedContact.type}</p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <h3 className="mb-2 font-bold text-ink">Invoices</h3>
                <p className="rounded-xl bg-paper p-4 text-sm text-muted">
                  Invoices for {selectedContact.name} will appear here from the backend.
                </p>
              </div>

              <div>
                <h3 className="mb-2 font-bold text-ink">Contracts</h3>
                <p className="rounded-xl bg-paper p-4 text-sm text-muted">
                  Package 1, Package 2 and Package 3 contracts will appear here.
                </p>
              </div>

              <div>
                <h3 className="mb-2 font-bold text-ink">Board Games</h3>
                <p className="rounded-xl bg-paper p-4 text-sm text-muted">
                  Boards allocated to this organisation will appear here.
                </p>
              </div>

              <div>
                <h3 className="mb-2 font-bold text-ink">Statement</h3>
                <p className="rounded-xl bg-paper p-4 text-sm text-muted">
                  Customer statement with invoices and payments will appear here.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-brand-light hover:text-brand ${
                  activeTab === tab ? "bg-brand-light text-brand" : "bg-paper text-muted"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email"
            className="w-64 rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition hover:border-brand focus:border-brand"
          />
        </div>

        {filteredContacts.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No contacts found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="py-3 pr-4 font-medium">Organisation</th>
                  <th className="py-3 pr-4 font-medium">Type</th>
                  <th className="py-3 pr-4 font-medium">Tier</th>
                  <th className="py-3 pr-4 font-medium">Email</th>
                  <th className="py-3 pr-4 font-medium">Phone</th>
                  <th className="py-3 pr-4 font-medium">Balance</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredContacts.map((contact) => (
                  <tr
                    key={contact.id}
                    onClick={() => setSelectedContact(contact)}
                    className="cursor-pointer border-b border-border transition last:border-0 hover:bg-paper"
                  >
                    <td className="py-4 pr-4 font-semibold text-ink">
                      {contact.name}
                    </td>
                    <td className="py-4 pr-4">
                      <span className="rounded-full bg-brand-light px-3 py-1 text-xs font-semibold text-brand">
                        {contact.type}
                      </span>
                    </td>
                    <td className="py-4 pr-4 text-ink/80">{contact.tier}</td>
                    <td className="py-4 pr-4 text-muted">{contact.email}</td>
                    <td className="py-4 pr-4 text-muted">{contact.phone}</td>
                    <td className="py-4 pr-4 font-semibold">
                      {contact.balance === 0 ? (
                        <span className="text-teal">RWF 0 - Paid</span>
                      ) : (
                        <span className="text-ink">{formatRwf(contact.balance)}</span>
                      )}
                    </td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEdit(contact);
                          }}
                          className="rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-brand-light hover:text-brand"
                        >
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(contact.id);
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