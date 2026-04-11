import React, { useState, useEffect, useCallback } from "react";
import { authFetch } from "../api";

const API_BASE = process.env.REACT_APP_API_URL || "";

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showCallModal, setShowCallModal] = useState(false);
  const [callTarget, setCallTarget] = useState(null);
  const [callMessage, setCallMessage] = useState("");
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", group: "General" });
  const [editingId, setEditingId] = useState(null);

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const fetchContacts = useCallback(async () => {
    try {
      const res = await authFetch(`${API_BASE}/api/contacts`);
      if (!res.ok) throw new Error("Failed to load contacts");
      setContacts(await res.json());
    } catch {
      showToast("Failed to load contacts", "error");
    }
  }, [showToast]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  async function handleSave() {
    if (!form.name || !form.phone) {
      showToast("Name and phone are required", "error");
      return;
    }
    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `${API_BASE}/api/contacts/${editingId}` : `${API_BASE}/api/contacts`;
    try {
      const res = await authFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to save contact");
      showToast(editingId ? "Contact updated" : "Contact added");
      setShowModal(false);
      setForm({ name: "", phone: "", email: "", group: "General" });
      setEditingId(null);
      fetchContacts();
    } catch {
      showToast("Failed to save", "error");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this contact?")) return;
    try {
      const res = await authFetch(`${API_BASE}/api/contacts/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      showToast("Contact deleted");
      fetchContacts();
    } catch {
      showToast("Failed to delete", "error");
    }
  }

  function openEdit(contact) {
    setForm({ name: contact.name, phone: contact.phone, email: contact.email, group: contact.group });
    setEditingId(contact.id);
    setShowModal(true);
  }

  function openCallSingle(contact) {
    setCallTarget(contact);
    setCallMessage("");
    setShowCallModal(true);
  }

  function openCallBulk() {
    if (selectedContacts.length === 0) {
      showToast("Select contacts to call", "error");
      return;
    }
    setCallTarget(null); // null means bulk
    setCallMessage("");
    setShowCallModal(true);
  }

  async function makeCall() {
    setShowCallModal(false);
    if (callTarget) {
      // Single call
      try {
        const res = await authFetch(`${API_BASE}/api/twilio/call`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ to: callTarget.phone, message: callMessage || undefined }),
        });
        const data = await res.json();
        if (data.success) {
          showToast(`Calling ${callTarget.name}...`);
        } else {
          showToast(data.error || "Call failed", "error");
        }
      } catch {
        showToast("Call failed — check Twilio settings", "error");
      }
    } else {
      // Bulk call
      const bulkContacts = contacts.filter((c) => selectedContacts.includes(c.id));
      try {
        const res = await authFetch(`${API_BASE}/api/twilio/call-bulk`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contacts: bulkContacts, message: callMessage || undefined }),
        });
        const data = await res.json();
        const initiated = data.results?.filter((r) => r.status === "initiated").length || 0;
        const failed = data.results?.filter((r) => r.status === "failed").length || 0;
        showToast(`${initiated} calls initiated, ${failed} failed`, initiated > 0 ? "success" : "error");
        setSelectedContacts([]);
      } catch {
        showToast("Bulk call failed — check Twilio settings", "error");
      }
    }
  }

  async function sendSMS(contact) {
    const body = prompt(`Enter SMS message for ${contact.name}:`);
    if (!body) return;
    try {
      const res = await authFetch(`${API_BASE}/api/twilio/sms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: contact.phone, body }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`SMS sent to ${contact.name}`);
      } else {
        showToast(data.error || "SMS failed", "error");
      }
    } catch {
      showToast("SMS failed — check Twilio settings", "error");
    }
  }

  function toggleSelect(id) {
    setSelectedContacts((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function toggleSelectAll() {
    if (selectedContacts.length === contacts.length) {
      setSelectedContacts([]);
    } else {
      setSelectedContacts(contacts.map((c) => c.id));
    }
  }

  return (
    <>
      <div className="topbar">
        <div>
          <div className="topbar-title">Contacts</div>
          <div className="topbar-subtitle">Manage your contact list and make Twilio calls</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {selectedContacts.length > 0 && (
            <button className="btn btn-green" onClick={openCallBulk}>
              Call Selected ({selectedContacts.length})
            </button>
          )}
          <button
            className="btn btn-primary"
            onClick={() => {
              setForm({ name: "", phone: "", email: "", group: "General" });
              setEditingId(null);
              setShowModal(true);
            }}
          >
            + Add Contact
          </button>
        </div>
      </div>

      <div className="page-content">
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th style={{ width: 40 }}>
                    <input
                      type="checkbox"
                      checked={contacts.length > 0 && selectedContacts.length === contacts.length}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Group</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedContacts.includes(c.id)}
                        onChange={() => toggleSelect(c.id)}
                      />
                    </td>
                    <td style={{ fontWeight: 600 }}>{c.name}</td>
                    <td>{c.phone}</td>
                    <td>{c.email || "—"}</td>
                    <td>
                      <span className="badge badge-blue">{c.group}</span>
                    </td>
                    <td>
                      <span className="badge badge-green">{c.status}</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-green btn-sm" onClick={() => openCallSingle(c)} title="Call">
                          Call
                        </button>
                        <button className="btn btn-outline btn-sm" onClick={() => sendSMS(c)} title="SMS">
                          SMS
                        </button>
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(c)}>
                          Edit
                        </button>
                        <button className="btn btn-red btn-sm" onClick={() => handleDelete(c.id)}>
                          Del
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {contacts.length === 0 && (
                  <tr>
                    <td colSpan="7" style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>
                      No contacts yet. Add your first contact!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add/Edit Contact Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingId ? "Edit Contact" : "Add Contact"}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Name *</label>
                <input
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="John Doe"
                />
              </div>
              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  className="form-input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1234567890"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input
                    className="form-input"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="john@example.com"
                  />
                </div>
                <div className="form-group">
                  <label>Group</label>
                  <select
                    className="form-input"
                    value={form.group}
                    onChange={(e) => setForm({ ...form, group: e.target.value })}
                  >
                    <option>General</option>
                    <option>Customers</option>
                    <option>Support</option>
                    <option>Sales</option>
                    <option>VIP</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSave}>
                {editingId ? "Update" : "Add Contact"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Call Modal */}
      {showCallModal && (
        <div className="modal-overlay" onClick={() => setShowCallModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {callTarget
                  ? `Call ${callTarget.name}`
                  : `Bulk Call (${selectedContacts.length} contacts)`}
              </h3>
              <button className="modal-close" onClick={() => setShowCallModal(false)}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: 12, color: "var(--muted)", fontSize: 13 }}>
                {callTarget
                  ? `Calling ${callTarget.phone} via Twilio`
                  : `Calling ${selectedContacts.length} contacts via Twilio`}
              </p>
              <div className="form-group">
                <label>Call Message (TTS)</label>
                <textarea
                  className="form-input"
                  value={callMessage}
                  onChange={(e) => setCallMessage(e.target.value)}
                  placeholder="Hello! This is a call from BotFlow AI Chatbot System..."
                  rows={3}
                />
              </div>
              {!callTarget && (
                <div style={{ fontSize: 12, color: "var(--muted)" }}>
                  Selected:{" "}
                  {contacts
                    .filter((c) => selectedContacts.includes(c.id))
                    .map((c) => c.name)
                    .join(", ")}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowCallModal(false)}>
                Cancel
              </button>
              <button className="btn btn-green" onClick={makeCall}>
                Make Call
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
    </>
  );
}
