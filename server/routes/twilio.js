const express = require("express");
const prisma = require("../prisma");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);
router.use(requireRole("ADMIN"));

async function getSettings() {
  return prisma.twilioSetting.upsert({
    where: { id: 1 },
    create: {},
    update: {},
  });
}

function maskValue(value) {
  if (!value) return "";
  if (value.length <= 8) return "••••••••";
  return `${value.slice(0, 6)}...${value.slice(-4)}`;
}

function getTwilioClient(settings) {
  if (!settings.accountSid || !settings.authToken) {
    return null;
  }
  const twilio = require("twilio");
  return twilio(settings.accountSid, settings.authToken);
}

router.get("/settings", async (_req, res) => {
  const settings = await getSettings();
  res.json({
    accountSid: maskValue(settings.accountSid),
    authToken: settings.authToken ? "••••••••" : "",
    phoneNumber: settings.phoneNumber,
    configured: !!(settings.accountSid && settings.authToken && settings.phoneNumber),
  });
});

router.post("/settings", async (req, res) => {
  const { accountSid, authToken, phoneNumber } = req.body;
  const settings = await prisma.twilioSetting.update({
    where: { id: 1 },
    data: {
      accountSid: accountSid || undefined,
      authToken: authToken || undefined,
      phoneNumber: phoneNumber || undefined,
    },
  });
  res.json({ message: "Twilio settings updated", configured: !!(settings.accountSid && settings.authToken && settings.phoneNumber) });
});

router.post("/test", async (_req, res) => {
  const settings = await getSettings();
  const client = getTwilioClient(settings);
  if (!client) {
    return res.status(400).json({ error: "Twilio not configured. Please set credentials first." });
  }
  try {
    const account = await client.api.accounts(settings.accountSid).fetch();
    res.json({
      success: true,
      accountName: account.friendlyName,
      status: account.status,
    });
  } catch (err) {
    res.status(400).json({ error: "Connection failed: " + err.message });
  }
});

router.post("/call", async (req, res) => {
  const { to, message } = req.body;
  if (!to) {
    return res.status(400).json({ error: "Phone number (to) is required" });
  }
  const settings = await getSettings();
  const client = getTwilioClient(settings);
  if (!client) {
    return res.status(400).json({ error: "Twilio not configured" });
  }
  try {
    const twimlMessage = message || "Hello! This is a call from BotFlow AI Chatbot System. Thank you for being our valued contact.";
    const call = await client.calls.create({
      twiml: `<Response><Say voice="alice">${twimlMessage}</Say></Response>`,
      to,
      from: settings.phoneNumber,
    });
    res.json({ success: true, callSid: call.sid, status: call.status, to: call.to, from: call.from });
  } catch (err) {
    res.status(400).json({ error: "Call failed: " + err.message });
  }
});

router.post("/call-bulk", async (req, res) => {
  const { contacts, message } = req.body;
  if (!contacts || !Array.isArray(contacts) || contacts.length === 0) {
    return res.status(400).json({ error: "Contacts array is required" });
  }
  const settings = await getSettings();
  const client = getTwilioClient(settings);
  if (!client) {
    return res.status(400).json({ error: "Twilio not configured" });
  }
  const twimlMessage = message || "Hello! This is a call from BotFlow AI Chatbot System.";
  const results = [];
  for (const contact of contacts) {
    try {
      const call = await client.calls.create({
        twiml: `<Response><Say voice="alice">${twimlMessage}</Say></Response>`,
        to: contact.phone,
        from: settings.phoneNumber,
      });
      results.push({ name: contact.name, phone: contact.phone, status: "initiated", callSid: call.sid });
    } catch (err) {
      results.push({ name: contact.name, phone: contact.phone, status: "failed", error: err.message });
    }
  }
  res.json({ results });
});

router.post("/sms", async (req, res) => {
  const { to, body } = req.body;
  if (!to || !body) {
    return res.status(400).json({ error: "Phone number (to) and message body are required" });
  }
  const settings = await getSettings();
  const client = getTwilioClient(settings);
  if (!client) {
    return res.status(400).json({ error: "Twilio not configured" });
  }
  try {
    const msg = await client.messages.create({
      body,
      to,
      from: settings.phoneNumber,
    });
    res.json({ success: true, messageSid: msg.sid, status: msg.status });
  } catch (err) {
    res.status(400).json({ error: "SMS failed: " + err.message });
  }
});

router.get("/calls", async (_req, res) => {
  const settings = await getSettings();
  const client = getTwilioClient(settings);
  if (!client) {
    return res.status(400).json({ error: "Twilio not configured" });
  }
  try {
    const calls = await client.calls.list({ limit: 20 });
    res.json(
      calls.map((c) => ({
        sid: c.sid,
        to: c.to,
        from: c.from,
        status: c.status,
        direction: c.direction,
        duration: c.duration,
        startTime: c.startTime,
      }))
    );
  } catch (err) {
    res.status(400).json({ error: "Failed to fetch calls: " + err.message });
  }
});

module.exports = router;
