const express = require("express");
const router = express.Router();

// In-memory Twilio settings (persisted in env, configurable via API)
let twilioSettings = {
  accountSid: process.env.TWILIO_ACCOUNT_SID || "",
  authToken: process.env.TWILIO_AUTH_TOKEN || "",
  phoneNumber: process.env.TWILIO_PHONE_NUMBER || "",
};

function getTwilioClient() {
  if (!twilioSettings.accountSid || !twilioSettings.authToken) {
    return null;
  }
  const twilio = require("twilio");
  return twilio(twilioSettings.accountSid, twilioSettings.authToken);
}

// GET current settings (masked)
router.get("/settings", (_req, res) => {
  res.json({
    accountSid: twilioSettings.accountSid
      ? twilioSettings.accountSid.slice(0, 6) + "..." + twilioSettings.accountSid.slice(-4)
      : "",
    authToken: twilioSettings.authToken ? "••••••••" : "",
    phoneNumber: twilioSettings.phoneNumber,
    configured: !!(twilioSettings.accountSid && twilioSettings.authToken && twilioSettings.phoneNumber),
  });
});

// POST update settings
router.post("/settings", (req, res) => {
  const { accountSid, authToken, phoneNumber } = req.body;
  if (accountSid) twilioSettings.accountSid = accountSid;
  if (authToken) twilioSettings.authToken = authToken;
  if (phoneNumber) twilioSettings.phoneNumber = phoneNumber;
  res.json({ message: "Twilio settings updated", configured: true });
});

// POST test connection
router.post("/test", async (_req, res) => {
  const client = getTwilioClient();
  if (!client) {
    return res.status(400).json({ error: "Twilio not configured. Please set credentials first." });
  }
  try {
    const account = await client.api.accounts(twilioSettings.accountSid).fetch();
    res.json({
      success: true,
      accountName: account.friendlyName,
      status: account.status,
    });
  } catch (err) {
    res.status(400).json({ error: "Connection failed: " + err.message });
  }
});

// POST make a call to a contact
router.post("/call", async (req, res) => {
  const { to, message } = req.body;
  if (!to) {
    return res.status(400).json({ error: "Phone number (to) is required" });
  }
  const client = getTwilioClient();
  if (!client) {
    return res.status(400).json({ error: "Twilio not configured" });
  }
  try {
    const twimlMessage = message || "Hello! This is a call from BotFlow AI Chatbot System. Thank you for being our valued contact.";
    const call = await client.calls.create({
      twiml: `<Response><Say voice="alice">${twimlMessage}</Say></Response>`,
      to: to,
      from: twilioSettings.phoneNumber,
    });
    res.json({
      success: true,
      callSid: call.sid,
      status: call.status,
      to: call.to,
      from: call.from,
    });
  } catch (err) {
    res.status(400).json({ error: "Call failed: " + err.message });
  }
});

// POST make bulk calls to multiple contacts
router.post("/call-bulk", async (req, res) => {
  const { contacts, message } = req.body;
  if (!contacts || !Array.isArray(contacts) || contacts.length === 0) {
    return res.status(400).json({ error: "Contacts array is required" });
  }
  const client = getTwilioClient();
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
        from: twilioSettings.phoneNumber,
      });
      results.push({ name: contact.name, phone: contact.phone, status: "initiated", callSid: call.sid });
    } catch (err) {
      results.push({ name: contact.name, phone: contact.phone, status: "failed", error: err.message });
    }
  }
  res.json({ results });
});

// POST send SMS
router.post("/sms", async (req, res) => {
  const { to, body } = req.body;
  if (!to || !body) {
    return res.status(400).json({ error: "Phone number (to) and message body are required" });
  }
  const client = getTwilioClient();
  if (!client) {
    return res.status(400).json({ error: "Twilio not configured" });
  }
  try {
    const msg = await client.messages.create({
      body: body,
      to: to,
      from: twilioSettings.phoneNumber,
    });
    res.json({ success: true, messageSid: msg.sid, status: msg.status });
  } catch (err) {
    res.status(400).json({ error: "SMS failed: " + err.message });
  }
});

// GET call logs
router.get("/calls", async (req, res) => {
  const client = getTwilioClient();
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
