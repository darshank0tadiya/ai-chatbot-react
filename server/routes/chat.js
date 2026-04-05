const express = require("express");
const { v4: uuidv4 } = require("uuid");
const router = express.Router();

// In-memory conversations store
const conversations = [];

const knowledgeBase = [
  { question: "order status", answer: "You can check your order status by providing your order ID. I'll look it up for you!" },
  { question: "billing", answer: "For billing issues, I can help you view invoices, update payment methods, or resolve charges." },
  { question: "refund", answer: "Refund requests are processed within 5-7 business days. I can initiate one for you." },
  { question: "shipping", answer: "Standard shipping takes 3-5 business days. Express shipping is 1-2 business days." },
  { question: "account", answer: "I can help you with account settings, password resets, or profile updates." },
  { question: "pricing", answer: "Our pricing plans start at $9.99/month. Would you like me to show you a comparison?" },
  { question: "technical", answer: "For technical issues, I'll gather some details and either resolve it or connect you with our tech team." },
  { question: "cancel", answer: "I can help with cancellations. Could you provide your order or subscription ID?" },
];

function findAnswer(message) {
  const lower = message.toLowerCase();
  for (const entry of knowledgeBase) {
    if (lower.includes(entry.question)) {
      return entry.answer;
    }
  }
  return null;
}

// POST send message to bot
router.post("/message", (req, res) => {
  const { conversationId, message } = req.body;
  if (!message) return res.status(400).json({ error: "Message is required" });

  let convo = conversations.find((c) => c.id === conversationId);
  if (!convo) {
    convo = {
      id: conversationId || uuidv4(),
      messages: [],
      status: "active",
      createdAt: new Date().toISOString(),
    };
    conversations.push(convo);
  }

  convo.messages.push({ from: "user", text: message, time: new Date().toISOString() });

  // Bot response logic
  const kbAnswer = findAnswer(message);
  let botReply;
  if (kbAnswer) {
    botReply = kbAnswer;
  } else if (message.toLowerCase().includes("human") || message.toLowerCase().includes("agent")) {
    botReply = "I'll connect you with a human agent right away. Please hold on!";
    convo.status = "escalated";
  } else if (message.toLowerCase().includes("hello") || message.toLowerCase().includes("hi")) {
    botReply = "Hi there! I'm the Support Bot. How can I help you today?";
  } else if (message.toLowerCase().includes("thank")) {
    botReply = "You're welcome! Is there anything else I can help with?";
  } else if (message.toLowerCase().includes("bye") || message.toLowerCase().includes("no, thanks")) {
    botReply = "Great! Have a wonderful day! Your feedback means a lot to us.";
    convo.status = "resolved";
  } else {
    botReply = "I understand your concern. Let me look into that for you. Could you provide a bit more detail?";
  }

  convo.messages.push({ from: "bot", text: botReply, time: new Date().toISOString() });

  res.json({
    conversationId: convo.id,
    reply: botReply,
    status: convo.status,
  });
});

// GET all conversations
router.get("/conversations", (_req, res) => {
  res.json(
    conversations.map((c) => ({
      id: c.id,
      messageCount: c.messages.length,
      status: c.status,
      lastMessage: c.messages[c.messages.length - 1]?.text || "",
      createdAt: c.createdAt,
    }))
  );
});

// GET single conversation
router.get("/conversation/:id", (req, res) => {
  const convo = conversations.find((c) => c.id === req.params.id);
  if (!convo) return res.status(404).json({ error: "Conversation not found" });
  res.json(convo);
});

// POST escalate conversation
router.post("/escalate/:id", (req, res) => {
  const convo = conversations.find((c) => c.id === req.params.id);
  if (!convo) return res.status(404).json({ error: "Conversation not found" });
  convo.status = "escalated";
  convo.messages.push({
    from: "system",
    text: "Conversation escalated to human agent",
    time: new Date().toISOString(),
  });
  res.json({ message: "Conversation escalated", conversation: convo });
});

module.exports = router;
