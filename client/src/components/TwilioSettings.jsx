import React, { useState, useEffect } from "react";
import { authFetch } from "../api";

const API_BASE = process.env.REACT_APP_API_URL || "";

export default function TwilioSettings() {
  const [settings, setSettings] = useState({ accountSid: "", authToken: "", phoneNumber: "", configured: false });
  const [form, setForm] = useState({ accountSid: "", authToken: "", phoneNumber: "" });
  const [testResult, setTestResult] = useState(null);
  const [callLogs, setCallLogs] = useState([]);
  const [toast, setToast] = useState(null);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  useEffect(() => {
    async function loadTwilioSettings() {
      try {
        const res = await authFetch(`${API_BASE}/api/twilio/settings`);
        if (res.ok) {
          const data = await res.json();
          setSettings(data);
          setForm({ accountSid: "", authToken: "", phoneNumber: data.phoneNumber || "" });
        }
      } catch {}
    }

    async function loadCallLogs() {
      try {
        const res = await authFetch(`${API_BASE}/api/twilio/calls`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) setCallLogs(data);
        }
      } catch {}
    }

    loadTwilioSettings();
    loadCallLogs();
  }, []);

  async function saveSettings() {
    setSaving(true);
    try {
      const body = {};
      if (form.accountSid) body.accountSid = form.accountSid;
      if (form.authToken) body.authToken = form.authToken;
      if (form.phoneNumber) body.phoneNumber = form.phoneNumber;

      const res = await authFetch(`${API_BASE}/api/twilio/settings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      showToast(data.message || "Settings saved");

      const updated = await authFetch(`${API_BASE}/api/twilio/settings`);
      if (updated.ok) {
        const updatedData = await updated.json();
        setSettings(updatedData);
        setForm({ accountSid: "", authToken: "", phoneNumber: updatedData.phoneNumber || "" });
      }
    } catch {
      showToast("Failed to save settings", "error");
    }
    setSaving(false);
  }

  async function testConnection() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await authFetch(`${API_BASE}/api/twilio/test`, { method: "POST" });
      const data = await res.json();
      if (res.ok && data.success) {
        setTestResult({ success: true, message: `Connected! Account: ${data.accountName} (${data.status})` });
      } else {
        setTestResult({ success: false, message: data.error || "Connection test failed" });
      }
    } catch {
      setTestResult({ success: false, message: "Connection test failed" });
    }
    setTesting(false);
  }

  return (
    <>
      <div className="topbar">
        <div>
          <div className="topbar-title">Twilio Settings</div>
          <div className="topbar-subtitle">Configure Twilio credentials for voice calls and SMS</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <span className={`badge ${settings.configured ? "badge-green" : "badge-amber"}`}>
            {settings.configured ? "● Connected" : "● Not Configured"}
          </span>
        </div>
      </div>

      <div className="page-content">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Settings Form */}
          <div className="card">
            <div className="card-header">
              <h3>Twilio Credentials</h3>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label>Account SID</label>
                <input
                  className="form-input"
                  value={form.accountSid}
                  onChange={(e) => setForm({ ...form, accountSid: e.target.value })}
                  placeholder={settings.accountSid || "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"}
                />
                {settings.accountSid && (
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>
                    Current: {settings.accountSid}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Auth Token</label>
                <input
                  className="form-input"
                  type="password"
                  value={form.authToken}
                  onChange={(e) => setForm({ ...form, authToken: e.target.value })}
                  placeholder={settings.authToken || "Enter auth token"}
                />
                {settings.authToken && (
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>
                    Current: {settings.authToken}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Twilio Phone Number</label>
                <input
                  className="form-input"
                  value={form.phoneNumber}
                  onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                  placeholder="+1234567890"
                />
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn btn-primary" onClick={saveSettings} disabled={saving}>
                  {saving ? "Saving..." : "Save Settings"}
                </button>
                <button className="btn btn-outline" onClick={testConnection} disabled={testing}>
                  {testing ? "Testing..." : "Test Connection"}
                </button>
              </div>

              {testResult && (
                <div
                  style={{
                    marginTop: 12,
                    padding: "10px 14px",
                    borderRadius: 6,
                    fontSize: 13,
                    background: testResult.success ? "var(--green-light)" : "var(--red-light)",
                    color: testResult.success ? "var(--green)" : "var(--red)",
                  }}
                >
                  {testResult.message}
                </div>
              )}
            </div>
          </div>

          {/* How-to Guide */}
          <div className="card">
            <div className="card-header">
              <h3>Setup Guide</h3>
            </div>
            <div className="card-body">
              <div style={{ fontSize: 13, lineHeight: 1.7, color: "var(--text)" }}>
                <p style={{ marginBottom: 12 }}>
                  <strong>Step 1:</strong> Create a Twilio account at{" "}
                  <span style={{ color: "var(--blue)" }}>twilio.com</span>
                </p>
                <p style={{ marginBottom: 12 }}>
                  <strong>Step 2:</strong> Get your Account SID and Auth Token from the Twilio Console dashboard.
                </p>
                <p style={{ marginBottom: 12 }}>
                  <strong>Step 3:</strong> Buy a phone number from Twilio (or use the trial number).
                </p>
                <p style={{ marginBottom: 12 }}>
                  <strong>Step 4:</strong> Enter your credentials here and click "Save Settings".
                </p>
                <p style={{ marginBottom: 12 }}>
                  <strong>Step 5:</strong> Click "Test Connection" to verify everything works.
                </p>
                <p>
                  <strong>Step 6:</strong> Go to Contacts page to make calls or send SMS!
                </p>
              </div>

              <div
                style={{
                  marginTop: 16,
                  padding: "12px 14px",
                  background: "var(--amber-light)",
                  borderRadius: 6,
                  fontSize: 12,
                  color: "var(--amber)",
                }}
              >
                <strong>Note:</strong> Trial accounts can only call verified numbers. Upgrade your Twilio account to
                call any number.
              </div>
            </div>
          </div>
        </div>

        {/* Call Logs */}
        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-header">
            <h3>Recent Call Logs</h3>
            <span className="badge badge-blue">{callLogs.length} calls</span>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>To</th>
                  <th>From</th>
                  <th>Status</th>
                  <th>Direction</th>
                  <th>Duration</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {callLogs.map((log) => (
                  <tr key={log.sid}>
                    <td>{log.to}</td>
                    <td>{log.from}</td>
                    <td>
                      <span
                        className={`badge ${
                          log.status === "completed"
                            ? "badge-green"
                            : log.status === "failed"
                            ? "badge-red"
                            : "badge-amber"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td>{log.direction}</td>
                    <td>{log.duration ? `${log.duration}s` : "—"}</td>
                    <td style={{ fontSize: 12 }}>
                      {log.startTime ? new Date(log.startTime).toLocaleString() : "—"}
                    </td>
                  </tr>
                ))}
                {callLogs.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: 30, color: "var(--muted)" }}>
                      No call logs yet. Configure Twilio and make your first call!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
    </>
  );
}
