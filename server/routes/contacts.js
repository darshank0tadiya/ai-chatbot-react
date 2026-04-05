const express = require("express");
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const router = express.Router();
const DATA_FILE = path.join(__dirname, "..", "data", "contacts.json");

function readContacts() {
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(raw);
}

function writeContacts(contacts) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(contacts, null, 2));
}

// GET all contacts
router.get("/", (_req, res) => {
  const contacts = readContacts();
  res.json(contacts);
});

// GET single contact
router.get("/:id", (req, res) => {
  const contacts = readContacts();
  const contact = contacts.find((c) => c.id === req.params.id);
  if (!contact) return res.status(404).json({ error: "Contact not found" });
  res.json(contact);
});

// POST create contact
router.post("/", (req, res) => {
  const { name, phone, email, group } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ error: "Name and phone are required" });
  }
  const contacts = readContacts();
  const newContact = {
    id: uuidv4(),
    name,
    phone,
    email: email || "",
    group: group || "General",
    status: "active",
  };
  contacts.push(newContact);
  writeContacts(contacts);
  res.status(201).json(newContact);
});

// PUT update contact
router.put("/:id", (req, res) => {
  const contacts = readContacts();
  const idx = contacts.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Contact not found" });
  contacts[idx] = { ...contacts[idx], ...req.body, id: contacts[idx].id };
  writeContacts(contacts);
  res.json(contacts[idx]);
});

// DELETE contact
router.delete("/:id", (req, res) => {
  let contacts = readContacts();
  const len = contacts.length;
  contacts = contacts.filter((c) => c.id !== req.params.id);
  if (contacts.length === len) {
    return res.status(404).json({ error: "Contact not found" });
  }
  writeContacts(contacts);
  res.json({ message: "Contact deleted" });
});

module.exports = router;
