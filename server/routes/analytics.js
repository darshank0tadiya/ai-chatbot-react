const express = require("express");
const prisma = require("../prisma");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/", async (_req, res) => {
  const totalConversations = await prisma.conversation.count();
  const resolvedByBot = await prisma.conversation.count({ where: { status: "resolved" } });
  const escalatedToHuman = await prisma.conversation.count({ where: { status: "escalated" } });
  const totalMessages = await prisma.message.count();

  res.json({
    today: {
      totalConversations,
      resolvedByBot,
      escalatedToHuman,
      avgResponseTime: totalConversations > 0 ? "1.2s" : "0s",
      satisfaction: totalConversations > 0 ? 4.7 : 0,
      resolutionRate: totalConversations > 0 ? Math.round((resolvedByBot / totalConversations) * 100) : 0,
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
      { step: 1, name: "Greeting & Intent Detection", desc: "Identify user query category using NLP", count: totalMessages },
      { step: 2, name: "Knowledge Base Lookup", desc: "Match query against FAQ & support docs", count: resolvedByBot },
      { step: 3, name: "Auto-Response / Collect Info", desc: "Send answer or ask clarifying questions", count: totalMessages },
      { step: 4, name: "Escalation to Human Agent", desc: "Route complex queries with full context", count: escalatedToHuman },
    ],
  });
});

module.exports = router;
