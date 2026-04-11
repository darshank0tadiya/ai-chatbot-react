const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../prisma");
const { requireAuth, requireRole, JWT_SECRET } = require("../middleware/auth");

const router = express.Router();

function signToken(user) {
  return jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
}

function safeUser(user) {
  const { password, ...rest } = user;
  return rest;
}

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return res.status(409).json({ error: "Email already registered" });
  }

  const role = (await prisma.user.count()) === 0 ? "ADMIN" : "USER";
  const hashedPassword = bcrypt.hashSync(password, 10);

  const user = await prisma.user.create({
    data: {
      name: name || email.split("@")[0],
      email,
      password: hashedPassword,
      role,
    },
  });

  const token = signToken(user);
  return res.json({ user: safeUser(user), token });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = signToken(user);
  return res.json({ user: safeUser(user), token });
});

router.get("/profile", requireAuth, async (req, res) => {
  return res.json({ user: safeUser(req.user) });
});

router.get("/users", requireAuth, requireRole("ADMIN"), async (_req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(users);
});

router.put("/users/:id", requireAuth, requireRole("ADMIN"), async (req, res) => {
  const { role, name } = req.body;
  if (!role || !["ADMIN", "USER"].includes(role)) {
    return res.status(400).json({ error: "Role must be ADMIN or USER" });
  }

  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: { role, name },
  });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
});

module.exports = router;
