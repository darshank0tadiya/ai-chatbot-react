import React, { useState, useEffect } from "react";
import { authFetch } from "../api";

const API_BASE = process.env.REACT_APP_API_URL || "";

export default function Conversations() {
  const [conversations, setConversations] = useState([]);
  const [selectedConvo, setSelectedConvo] = useState(null);
  const [convoDetail, setConvoDetail] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadConversations() {
      try {
        const res = await authFetch(`${API_BASE}/api/chat/conversations`);
        if (!res.ok) throw new Error("Failed to load conversations");
        setConversations(await res.json());
      } catch (err) {
        setError(err.message);
      }
    }
    loadConversations();
  }, []);

  async function viewConversation(id) {
    setSelectedConvo(id);
    try {
      const res = await authFetch(`${API_BASE}/api/chat/conversation/${id}`);
      if (!res.ok) throw new Error("Cannot load conversation");
      const data = await res.json();
      setConvoDetail(data);
    } catch {
      setConvoDetail(null);
    }
  }

  async function escalate(id) {
    try {
      const res = await authFetch(`${API_BASE}/api/chat/escalate/${id}`, { method: "POST" });
      if (!res.ok) throw new Error("Escalation failed");
      await viewConversation(id);
      const refresh = await authFetch(`${API_BASE}/api/chat/conversations`);
      if (refresh.ok) setConversations(await refresh.json());
    } catch {
      setError("Failed to escalate conversation");
    }
  }

  return (
    <>
      <div className="topbar">
        <div>
          <div className="topbar-title">Conversations</div>
          <div className="topbar-subtitle">View and manage all bot conversations</div>
        </div>
        <span className="badge badge-blue">{conversations.length} total</span>
      </div>

      <div className="page-content">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Conversation List */}
          <div className="card">
            <div className="card-header">
              <h3>All Conversations</h3>
            </div>
            <div>
              {conversations.map((c) => (
                <div
                  key={c.id}
                  onClick={() => viewConversation(c.id)}
                  style={{
                    padding: "12px 16px",
                    borderBottom: "1px solid var(--border)",
                    cursor: "pointer",
                    background: selectedConvo === c.id ? "var(--blue-light)" : "transparent",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>#{c.id.slice(0, 8)}</span>
                    <span
                      className={`badge ${
                        c.status === "resolved"
                          ? "badge-green"
                          : c.status === "escalated"
                          ? "badge-amber"
                          : "badge-blue"
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>
                    {c.messageCount} messages — {c.lastMessage.slice(0, 60)}
                    {c.lastMessage.length > 60 ? "..." : ""}
                  </div>
                </div>
              ))}
              {conversations.length === 0 && (
                <div style={{ padding: 40, textAlign: "center", color: "var(--muted)", fontSize: 13 }}>
                  No conversations yet. Use the chatbot on the Dashboard to create one!
                </div>
              )}
            </div>
          </div>

          {/* Conversation Detail */}
          <div className="card">
            <div className="card-header">
              <h3>Conversation Detail</h3>
              {convoDetail && convoDetail.status !== "escalated" && (
                <button className="btn btn-outline btn-sm" onClick={() => escalate(convoDetail.id)}>
                  Escalate
                </button>
              )}
            </div>
            <div style={{ maxHeight: 500, overflowY: "auto" }}>
              {convoDetail ? (
                <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                  {convoDetail.messages.map((m, i) => (
                    <div key={i} className={`msg ${m.from}`}>
                      <div className={`msg-avatar ${m.from === "bot" ? "bot-av" : "user-av"}`}>
                        {m.from === "bot" ? "B" : m.from === "system" ? "S" : "U"}
                      </div>
                      <div>
                        <div className="msg-time">
                          {m.from === "bot" ? "Bot" : m.from === "system" ? "System" : "User"} ·{" "}
                          {new Date(m.time).toLocaleTimeString()}
                        </div>
                        <div className="msg-bubble">{m.text}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: 40, textAlign: "center", color: "var(--muted)", fontSize: 13 }}>
                  Select a conversation to view details
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
