const express = require("express");
const prisma = require("../prisma");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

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

router.post("/message", async (req, res) => {
  const { conversationId, message } = req.body;
  if (!message) return res.status(400).json({ error: "Message is required" });

  let conversation = null;
  if (conversationId) {
    conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: { messages: true },
    });
    if (conversation && conversation.userId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Permission denied" });
    }
  }

  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: {
        userId: req.user.id,
        status: "active",
      },
      include: {
        messages: true,
      },
    });
  }

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      from: "user",
      text: message,
    },
  });

  const kbAnswer = findAnswer(message);
  let botReply;
  if (kbAnswer) {
    botReply = kbAnswer;
  } else if (message.toLowerCase().includes("human") || message.toLowerCase().includes("agent")) {
    botReply = "I'll connect you with a human agent right away. Please hold on!";
    conversation = await prisma.conversation.update({
      where: { id: conversation.id },
      data: { status: "escalated" },
    });
  } else if (message.toLowerCase().includes("hello") || message.toLowerCase().includes("hi")) {
    botReply = "Hi there! I'm the Support Bot. How can I help you today?";
  } else if (message.toLowerCase().includes("thank")) {
    botReply = "You're welcome! Is there anything else I can help with?";
  } else if (message.toLowerCase().includes("bye") || message.toLowerCase().includes("no, thanks")) {
    botReply = "Great! Have a wonderful day! Your feedback means a lot to us.";
    conversation = await prisma.conversation.update({
      where: { id: conversation.id },
      data: { status: "resolved" },
    });
  } else {
    botReply = "I understand your concern. Let me look into that for you. Could you provide a bit more detail?";
  }

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      from: "bot",
      text: botReply,
    },
  });

  await prisma.conversation.update({
    where: { id: conversation.id },
    data: { updatedAt: new Date() },
  });

  res.json({
    conversationId: conversation.id,
    reply: botReply,
    status: conversation.status,
  });
});

router.get("/conversations", async (req, res) => {
  const where = req.user.role === "ADMIN" ? {} : { userId: req.user.id };
  const conversations = await prisma.conversation.findMany({
    where,
    include: { messages: true },
    orderBy: { updatedAt: "desc" },
  });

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

router.get("/conversation/:id", async (req, res) => {
  const conversation = await prisma.conversation.findUnique({
    where: { id: req.params.id },
    include: { messages: true },
  });
  if (!conversation) return res.status(404).json({ error: "Conversation not found" });
  if (conversation.userId !== req.user.id && req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Permission denied" });
  }
  res.json(conversation);
});

router.post("/escalate/:id", async (req, res) => {
  const conversation = await prisma.conversation.findUnique({ where: { id: req.params.id } });
  if (!conversation) return res.status(404).json({ error: "Conversation not found" });
  if (conversation.userId !== req.user.id && req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Permission denied" });
  }

  await prisma.conversation.update({
    where: { id: req.params.id },
    data: { status: "escalated", updatedAt: new Date() },
  });
  await prisma.message.create({
    data: {
      conversationId: req.params.id,
      from: "system",
      text: "Conversation escalated to human agent",
    },
  });

  const updatedConversation = await prisma.conversation.findUnique({
    where: { id: req.params.id },
    include: { messages: true },
  });
  res.json({ message: "Conversation escalated", conversation: updatedConversation });
});

module.exports = router;
