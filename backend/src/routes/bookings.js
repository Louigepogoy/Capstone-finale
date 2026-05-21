import { Router } from "express";
import { z } from "zod";
import { sql } from "../db/pool.js";
import { auth, role } from "../middleware/auth.js";
import { requireVerifiedUser } from "../middleware/verified.js";

const router = Router();

function map(b) {
  return {
    id: b.id,
    vehicleId: b.vehicle_id,
    customerId: b.customer_id,
    customerName: b.customer_name,
    vehicleMake: b.make,
    vehicleModel: b.model,
    licensePlate: b.license_plate,
    startDate: b.start_date,
    endDate: b.end_date,
    totalPrice: Number(b.total_price),
    status: b.status,
    notes: b.notes,
  };
}

function days(a, b) {
  return Math.ceil((new Date(b) - new Date(a)) / 86400000);
}

router.get("/", auth, async (req, res) => {
  let rows;
  if (req.user.role === "admin") {
    rows = await sql`
      SELECT b.*, c.full_name AS customer_name, v.make, v.model, v.license_plate
      FROM bookings b
      JOIN users c ON c.id = b.customer_id
      JOIN vehicles v ON v.id = b.vehicle_id
      ORDER BY b.id DESC
    `;
  } else if (req.user.role === "owner") {
    rows = await sql`
      SELECT b.*, c.full_name AS customer_name, v.make, v.model, v.license_plate
      FROM bookings b
      JOIN users c ON c.id = b.customer_id
      JOIN vehicles v ON v.id = b.vehicle_id
      WHERE v.owner_id = ${req.user.id}
      ORDER BY b.id DESC
    `;
  } else {
    rows = await sql`
      SELECT b.*, c.full_name AS customer_name, v.make, v.model, v.license_plate
      FROM bookings b
      JOIN users c ON c.id = b.customer_id
      JOIN vehicles v ON v.id = b.vehicle_id
      WHERE b.customer_id = ${req.user.id}
      ORDER BY b.id DESC
    `;
  }
  res.json(rows.map(map));
});

router.post("/", auth, role("customer"), requireVerifiedUser, async (req, res) => {
  try {
    const d = z
      .object({
        vehicleId: z.coerce.number(),
        startDate: z.string(),
        endDate: z.string(),
        notes: z.string().optional(),
      })
      .parse(req.body);

    const n = days(d.startDate, d.endDate);
    if (n < 1) return res.status(400).json({ error: "End date must be after start date" });

    const [vehicle] = await sql`SELECT * FROM vehicles WHERE id = ${d.vehicleId} AND status = 'approved'`;
    if (!vehicle) return res.status(400).json({ error: "Vehicle not available" });

    const clash = await sql`
      SELECT id FROM bookings
      WHERE vehicle_id = ${d.vehicleId}
        AND status IN ('pending','confirmed','active')
        AND start_date <= ${d.endDate}::date AND end_date >= ${d.startDate}::date
    `;
    if (clash.length) return res.status(409).json({ error: "Already booked for these dates" });

    const total = n * Number(vehicle.daily_rate);
    const [row] = await sql`
      INSERT INTO bookings (vehicle_id, customer_id, start_date, end_date, total_price, notes)
      VALUES (${d.vehicleId}, ${req.user.id}, ${d.startDate}, ${d.endDate}, ${total}, ${d.notes || null})
      RETURNING *
    `;

    const [full] = await sql`
      SELECT b.*, c.full_name AS customer_name, v.make, v.model, v.license_plate
      FROM bookings b
      JOIN users c ON c.id = b.customer_id
      JOIN vehicles v ON v.id = b.vehicle_id
      WHERE b.id = ${row.id}
    `;
    res.status(201).json(map(full));
  } catch (e) {
    res.status(400).json({ error: e.errors?.[0]?.message || e.message });
  }
});

router.patch("/:id/status", auth, async (req, res) => {
  const status = z
    .enum(["pending", "confirmed", "active", "completed", "cancelled"])
    .parse(req.body.status);
  const id = Number(req.params.id);

  const [b] = await sql`
    SELECT b.*, v.owner_id FROM bookings b
    JOIN vehicles v ON v.id = b.vehicle_id WHERE b.id = ${id}
  `;
  if (!b) return res.status(404).json({ error: "Not found" });

  if (req.user.role === "customer") {
    if (b.customer_id !== req.user.id) return res.status(403).json({ error: "Not allowed" });
    if (status !== "cancelled") return res.status(403).json({ error: "Customers can only cancel" });
  }
  if (req.user.role === "owner" && b.owner_id !== req.user.id) {
    return res.status(403).json({ error: "Not allowed" });
  }

  await sql`UPDATE bookings SET status = ${status} WHERE id = ${id}`;
  const [full] = await sql`
    SELECT b.*, c.full_name AS customer_name, v.make, v.model, v.license_plate
    FROM bookings b
    JOIN users c ON c.id = b.customer_id
    JOIN vehicles v ON v.id = b.vehicle_id
    WHERE b.id = ${id}
  `;
  res.json(map(full));
});

export default router;
