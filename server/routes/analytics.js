const express = require("express");
const router = express.Router();

// GET analytics data (mock data for demonstration)
router.get("/", (_req, res) => {
  res.json({
    today: {
      totalConversations: 474,
      resolvedByBot: 381,
      escalatedToHuman: 93,
      avgResponseTime: "1.2s",
      satisfaction: 4.7,
      resolutionRate: 80,
    },
    bots: [
      { name: "Support Bot", conversations: 142, status: "active", color: "#16a34a" },
      { name: "Sales Bot", conversations: 87, status: "active", color: "#2563eb" },
      { name: "Onboarding Bot", conversations: 34, status: "active", color: "#d97706" },
      { name: "FAQ Bot", conversations: 211, status: "active", color: "#7c3aed" },
    ],
    weeklyTrend: [
      { day: "Mon", conversations: 312, resolved: 250 },
      { day: "Tue", conversations: 428, resolved: 342 },
      { day: "Wed", conversations: 391, resolved: 320 },
      { day: "Thu", conversations: 456, resolved: 370 },
      { day: "Fri", conversations: 474, resolved: 381 },
      { day: "Sat", conversations: 220, resolved: 190 },
      { day: "Sun", conversations: 185, resolved: 160 },
    ],
    workflow: [
      { step: 1, name: "Greeting & Intent Detection", desc: "Identify user query category using NLP", count: 474 },
      { step: 2, name: "Knowledge Base Lookup", desc: "Match query against FAQ & support docs", count: 390 },
      { step: 3, name: "Auto-Response / Collect Info", desc: "Send answer or ask clarifying questions", count: 381 },
      { step: 4, name: "Escalation to Human Agent", desc: "Route complex queries with full context", count: 93 },
    ],
  });
});

module.exports = router;
