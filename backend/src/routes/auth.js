import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { sql } from "../db/pool.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.post("/register", async (req, res) => {
  try {
    const data = z
      .object({
        email: z.string().email(),
        password: z.string().min(6),
        fullName: z.string().min(2),
        phone: z.string().optional(),
        role: z.enum(["customer", "owner"]),
      })
      .parse(req.body);

    const exists = await sql`SELECT id FROM users WHERE email = ${data.email}`;
    if (exists.length) return res.status(409).json({ error: "Email already used" });

    const hash = await bcrypt.hash(data.password, 10);
    const [user] = await sql`
      INSERT INTO users (email, password_hash, full_name, phone, role)
      VALUES (${data.email}, ${hash}, ${data.fullName}, ${data.phone || null}, ${data.role})
      RETURNING id, email, full_name, phone, role
    `;

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(201).json({
      token,
      user: { id: user.id, email: user.email, fullName: user.full_name, phone: user.phone, role: user.role },
    });
  } catch (e) {
    res.status(400).json({ error: e.errors?.[0]?.message || e.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = z
      .object({ email: z.string().email(), password: z.string() })
      .parse(req.body);

    const [user] = await sql`SELECT * FROM users WHERE email = ${email}`;
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Wrong email or password" });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (e) {
    res.status(400).json({ error: e.errors?.[0]?.message || e.message });
  }
});

router.get("/me", auth, async (req, res) => {
  const [user] = await sql`
    SELECT id, email, full_name, phone, role FROM users WHERE id = ${req.user.id}
  `;
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({
    id: user.id,
    email: user.email,
    fullName: user.full_name,
    phone: user.phone,
    role: user.role,
  });
});

export default router;
