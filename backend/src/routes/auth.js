import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { sql } from "../db/pool.js";
import { auth } from "../middleware/auth.js";
import { mapUser } from "../utils/mapUser.js";

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  fullName: z.string().min(2),
  phone: z.string().optional(),
  role: z.enum(["customer", "owner"]),
  licenseNumber: z.string().min(3),
  licenseFrontUrl: z.string().url(),
  licenseBackUrl: z.string().url(),
  selfieUrl: z.string().url(),
});

router.post("/register", async (req, res) => {
  try {
    const data = registerSchema.parse(req.body);
    const exists = await sql`SELECT id FROM users WHERE email = ${data.email}`;
    if (exists.length) return res.status(409).json({ error: "Email already used" });

    const hash = await bcrypt.hash(data.password, 10);
    const [user] = await sql`
      INSERT INTO users (
        email, password_hash, full_name, phone, role,
        license_number, license_front_url, license_back_url, selfie_url, verification_status
      )
      VALUES (
        ${data.email}, ${hash}, ${data.fullName}, ${data.phone || null}, ${data.role},
        ${data.licenseNumber}, ${data.licenseFrontUrl}, ${data.licenseBackUrl}, ${data.selfieUrl}, 'pending'
      )
      RETURNING id, email, full_name, phone, role, license_number, license_front_url, license_back_url, selfie_url, verification_status
    `;

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(201).json({ token, user: mapUser(user) });
  } catch (e) {
    res.status(400).json({ error: e.errors?.[0]?.message || e.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = z.object({ email: z.string().email(), password: z.string() }).parse(req.body);
    const [user] = await sql`SELECT * FROM users WHERE email = ${email}`;
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Wrong email or password" });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({ token, user: mapUser(user) });
  } catch (e) {
    res.status(400).json({ error: e.errors?.[0]?.message || e.message });
  }
});

router.get("/me", auth, async (req, res) => {
  const [user] = await sql`SELECT * FROM users WHERE id = ${req.user.id}`;
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(mapUser(user));
});

export default router;
