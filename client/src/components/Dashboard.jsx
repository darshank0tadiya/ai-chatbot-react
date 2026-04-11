import React, { useState, useEffect } from "react";
import ChatPanel from "./ChatPanel";
import { authFetch } from "../api";

const API_BASE = process.env.REACT_APP_API_URL || "";

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const res = await authFetch(`${API_BASE}/api/analytics`);
        if (!res.ok) throw new Error("Unable to fetch analytics");
        setAnalytics(await res.json());
      } catch {
        setAnalytics(null);
      }
    }
    loadAnalytics();
  }, []);

  const stats = analytics?.today || {
    totalConversations: 474,
    resolvedByBot: 381,
    escalatedToHuman: 93,
    avgResponseTime: "1.2s",
    satisfaction: 4.7,
    resolutionRate: 80,
  };

  const workflow = analytics?.workflow || [
    { step: 1, name: "Greeting & Intent Detection", desc: "Identify user query category using NLP", count: 474 },
    { step: 2, name: "Knowledge Base Lookup", desc: "Match query against FAQ & support docs", count: 390 },
    { step: 3, name: "Auto-Response / Collect Info", desc: "Send answer or ask clarifying questions", count: 381 },
    { step: 4, name: "Escalation to Human Agent", desc: "Route complex queries with full context", count: 93 },
  ];

  return (
    <>
      <div className="topbar">
        <div>
          <div className="topbar-title">Support Bot – Live Preview</div>
          <div className="topbar-subtitle">Testing conversation flow in real-time</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span className="badge badge-green">● Bot Active</span>
          <button className="btn btn-outline" style={{ fontSize: 12 }}>
            Edit Flow
          </button>
          <button className="btn btn-primary">Deploy</button>
          <div className="avatar">DK</div>
        </div>
      </div>

      <div className="page-content">
        <div className="main-grid">
          <ChatPanel />

          <div className="right-panel">
            {/* Stats Card */}
            <div className="card">
              <div className="card-header">
                <h3>Today's Stats</h3>
                <span className="badge badge-blue">Live</span>
              </div>
              <div className="stat-row">
                <span className="stat-row-label">Total Conversations</span>
                <span className="stat-row-val">{stats.totalConversations}</span>
              </div>
              <div className="stat-row">
                <span className="stat-row-label">Resolved by Bot</span>
                <span className="stat-row-val" style={{ color: "var(--green)" }}>
                  {stats.resolvedByBot} ({stats.resolutionRate}%)
                </span>
              </div>
              <div className="stat-row">
                <span className="stat-row-label">Escalated to Human</span>
                <span className="stat-row-val" style={{ color: "var(--amber)" }}>
                  {stats.escalatedToHuman} ({100 - stats.resolutionRate}%)
                </span>
              </div>
              <div className="stat-row">
                <span className="stat-row-label">Avg. Response Time</span>
                <span className="stat-row-val">{stats.avgResponseTime}</span>
              </div>
              <div className="stat-row">
                <span className="stat-row-label">User Satisfaction</span>
                <span className="stat-row-val">{stats.satisfaction} / 5</span>
              </div>
            </div>

            {/* Workflow Card */}
            <div className="card">
              <div className="card-header">
                <h3>Active Workflow</h3>
                <span className="badge badge-green">Running</span>
              </div>
              <div style={{ padding: "12px 16px" }}>
                {workflow.map((s) => (
                  <div key={s.step} className="flow-step">
                    <div className="step-num">{s.step}</div>
                    <div className="step-content">
                      <div className="step-name">{s.name}</div>
                      <div className="step-desc">{s.desc}</div>
                      <span className="step-count">{s.count} today</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
