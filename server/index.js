require("dotenv").config();
const express = require("express");
const cors = require("cors");
const authRouter = require("./routes/auth");
const contactsRouter = require("./routes/contacts");
const twilioRouter = require("./routes/twilio");
const chatRouter = require("./routes/chat");
const analyticsRouter = require("./routes/analytics");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRouter);
app.use("/api/contacts", contactsRouter);
app.use("/api/twilio", twilioRouter);
app.use("/api/chat", chatRouter);
app.use("/api/analytics", analyticsRouter);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`BotFlow server running on http://localhost:${PORT}`);
});
