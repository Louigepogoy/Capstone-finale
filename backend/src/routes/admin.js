import { Router } from "express";
import { sql } from "../db/pool.js";
import { auth, role } from "../middleware/auth.js";

const router = Router();
router.use(auth, role("admin"));

router.get("/stats", async (_req, res) => {
  const [users, vehicles, bookings, pending, revenue] = await Promise.all([
    sql`SELECT COUNT(*)::int AS c FROM users`,
    sql`SELECT COUNT(*)::int AS c FROM vehicles`,
    sql`SELECT COUNT(*)::int AS c FROM bookings`,
    sql`SELECT COUNT(*)::int AS c FROM vehicles WHERE status = 'pending'`,
    sql`SELECT COALESCE(SUM(total_price),0)::float AS t FROM bookings WHERE status IN ('confirmed','active','completed')`,
  ]);
  res.json({
    totalUsers: users[0].c,
    totalVehicles: vehicles[0].c,
    totalBookings: bookings[0].c,
    pendingVehicles: pending[0].c,
    totalRevenue: revenue[0].t,
  });
});

router.get("/users", async (_req, res) => {
  const rows = await sql`SELECT id, email, full_name, phone, role FROM users ORDER BY id DESC`;
  res.json(rows.map((u) => ({
    id: u.id,
    email: u.email,
    fullName: u.full_name,
    phone: u.phone,
    role: u.role,
  })));
});

router.delete("/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) return res.status(400).json({ error: "Cannot delete yourself" });
  await sql`DELETE FROM users WHERE id = ${id} AND role != 'admin'`;
  res.json({ ok: true });
});

export default router;
