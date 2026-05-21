import { Router } from "express";
import { z } from "zod";
import { sql } from "../db/pool.js";
import { auth, role } from "../middleware/auth.js";
import { mapUser } from "../utils/mapUser.js";

const router = Router();
router.use(auth, role("admin"));

router.get("/stats", async (_req, res) => {
  const [users, vehicles, bookings, pendingV, pendingU, revenue] = await Promise.all([
    sql`SELECT COUNT(*)::int AS c FROM users`,
    sql`SELECT COUNT(*)::int AS c FROM vehicles`,
    sql`SELECT COUNT(*)::int AS c FROM bookings`,
    sql`SELECT COUNT(*)::int AS c FROM vehicles WHERE status = 'pending'`,
    sql`SELECT COUNT(*)::int AS c FROM users WHERE verification_status = 'pending' AND role != 'admin'`,
    sql`SELECT COALESCE(SUM(total_price),0)::float AS t FROM bookings WHERE status IN ('confirmed','active','completed')`,
  ]);
  res.json({
    totalUsers: users[0].c,
    totalVehicles: vehicles[0].c,
    totalBookings: bookings[0].c,
    pendingVehicles: pendingV[0].c,
    pendingVerifications: pendingU[0].c,
    totalRevenue: revenue[0].t,
  });
});

router.get("/users", async (_req, res) => {
  const rows = await sql`SELECT * FROM users ORDER BY id DESC`;
  res.json(rows.map(mapUser));
});

router.patch("/users/:id/verification", async (req, res) => {
  const status = z.enum(["pending", "verified", "rejected"]).parse(req.body.status);
  const id = Number(req.params.id);
  const [u] = await sql`SELECT role FROM users WHERE id = ${id}`;
  if (!u) return res.status(404).json({ error: "Not found" });
  if (u.role === "admin") return res.status(400).json({ error: "Cannot change admin verification" });

  const [row] = await sql`
    UPDATE users SET verification_status = ${status} WHERE id = ${id} RETURNING *
  `;
  res.json(mapUser(row));
});

router.delete("/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) return res.status(400).json({ error: "Cannot delete yourself" });
  await sql`DELETE FROM users WHERE id = ${id} AND role != 'admin'`;
  res.json({ ok: true });
});

export default router;
