const express = require("express");
const prisma = require("../prisma");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  const where = req.user.role === "ADMIN" ? {} : { ownerId: req.user.id };
  const contacts = await prisma.contact.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
  res.json(contacts);
});

router.get("/:id", async (req, res) => {
  const contact = await prisma.contact.findUnique({ where: { id: req.params.id } });
  if (!contact) return res.status(404).json({ error: "Contact not found" });
  if (contact.ownerId !== req.user.id && req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Permission denied" });
  }
  res.json(contact);
});

router.post("/", async (req, res) => {
  const { name, phone, email, group } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ error: "Name and phone are required" });
  }
  const newContact = await prisma.contact.create({
    data: {
      name,
      phone,
      email: email || "",
      group: group || "General",
      status: "active",
      ownerId: req.user.id,
    },
  });
  res.status(201).json(newContact);
});

router.put("/:id", async (req, res) => {
  const contact = await prisma.contact.findUnique({ where: { id: req.params.id } });
  if (!contact) return res.status(404).json({ error: "Contact not found" });
  if (contact.ownerId !== req.user.id && req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Permission denied" });
  }
  const updatedContact = await prisma.contact.update({
    where: { id: req.params.id },
    data: {
      ...req.body,
    },
  });
  res.json(updatedContact);
});

router.delete("/:id", async (req, res) => {
  const contact = await prisma.contact.findUnique({ where: { id: req.params.id } });
  if (!contact) return res.status(404).json({ error: "Contact not found" });
  if (contact.ownerId !== req.user.id && req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Permission denied" });
  }
  await prisma.contact.delete({ where: { id: req.params.id } });
  res.json({ message: "Contact deleted" });
});

module.exports = router;
