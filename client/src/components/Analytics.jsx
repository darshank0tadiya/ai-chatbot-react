import React, { useState, useEffect } from "react";
import { authFetch } from "../api";

const API_BASE = process.env.REACT_APP_API_URL || "";

export default function Analytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const res = await authFetch(`${API_BASE}/api/analytics`);
        if (!res.ok) throw new Error("Unable to load analytics");
        setData(await res.json());
      } catch {
        setData(null);
      }
    }
    loadAnalytics();
  }, []);

  if (!data) {
    return (
      <>
        <div className="topbar">
          <div>
            <div className="topbar-title">Analytics</div>
            <div className="topbar-subtitle">Loading...</div>
          </div>
        </div>
      </>
    );
  }

  const { today, bots, weeklyTrend } = data;
  const maxConvo = Math.max(...weeklyTrend.map((d) => d.conversations));

  return (
    <>
      <div className="topbar">
        <div>
          <div className="topbar-title">Analytics</div>
          <div className="topbar-subtitle">Bot performance and conversation metrics</div>
        </div>
      </div>

      <div className="page-content">
        {/* Stat Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-card-label">Total Conversations</div>
            <div className="stat-card-value">{today.totalConversations}</div>
            <div className="stat-card-sub">Today</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-label">Resolution Rate</div>
            <div className="stat-card-value" style={{ color: "var(--green)" }}>
              {today.resolutionRate}%
            </div>
            <div className="stat-card-sub">{today.resolvedByBot} resolved by bot</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-label">Escalations</div>
            <div className="stat-card-value" style={{ color: "var(--amber)" }}>
              {today.escalatedToHuman}
            </div>
            <div className="stat-card-sub">{100 - today.resolutionRate}% of total</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-label">Avg. Response Time</div>
            <div className="stat-card-value">{today.avgResponseTime}</div>
            <div className="stat-card-sub">Per message</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-label">User Satisfaction</div>
            <div className="stat-card-value" style={{ color: "var(--purple)" }}>
              {today.satisfaction}/5
            </div>
            <div className="stat-card-sub">Average rating</div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Weekly Trend Chart */}
          <div className="card">
            <div className="card-header">
              <h3>Weekly Trend</h3>
            </div>
            <div className="bar-chart">
              {weeklyTrend.map((d) => (
                <div key={d.day} className="bar-group">
                  <div
                    className="bar"
                    style={{
                      height: `${(d.conversations / maxConvo) * 120}px`,
                      background: "var(--blue)",
                      opacity: 0.3,
                    }}
                  />
                  <div
                    className="bar"
                    style={{
                      height: `${(d.resolved / maxConvo) * 120}px`,
                      background: "var(--blue)",
                      marginTop: -((d.resolved / maxConvo) * 120),
                    }}
                  />
                  <div className="bar-label">{d.day}</div>
                </div>
              ))}
            </div>
            <div style={{ padding: "8px 16px 12px", display: "flex", gap: 16, fontSize: 11, color: "var(--muted)" }}>
              <span>
                <span style={{ display: "inline-block", width: 10, height: 10, background: "var(--blue)", borderRadius: 2, marginRight: 4, verticalAlign: "middle" }} />
                Resolved
              </span>
              <span>
                <span style={{ display: "inline-block", width: 10, height: 10, background: "var(--blue)", opacity: 0.3, borderRadius: 2, marginRight: 4, verticalAlign: "middle" }} />
                Total
              </span>
            </div>
          </div>

          {/* Bot Performance */}
          <div className="card">
            <div className="card-header">
              <h3>Bot Performance</h3>
            </div>
            <div>
              {bots.map((bot) => (
                <div
                  key={bot.name}
                  style={{
                    padding: "12px 16px",
                    borderBottom: "1px solid var(--border)",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: bot.color,
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{bot.name}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>{bot.conversations} conversations today</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div
                      style={{
                        width: 100,
                        height: 6,
                        background: "var(--border)",
                        borderRadius: 3,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${(bot.conversations / today.totalConversations) * 100}%`,
                          height: "100%",
                          background: bot.color,
                          borderRadius: 3,
                        }}
                      />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, minWidth: 30 }}>
                      {Math.round((bot.conversations / today.totalConversations) * 100)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
