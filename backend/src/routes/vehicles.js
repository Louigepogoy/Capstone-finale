import { Router } from "express";
import { z } from "zod";
import { sql } from "../db/pool.js";
import { auth, role } from "../middleware/auth.js";

const router = Router();

const schema = z.object({
  make: z.string().min(1),
  model: z.string().min(1),
  year: z.coerce.number().int().min(1990).max(2030),
  licensePlate: z.string().min(1),
  color: z.string().optional(),
  dailyRate: z.coerce.number().positive(),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
});

function map(v) {
  return {
    id: v.id,
    ownerId: v.owner_id,
    ownerName: v.owner_name,
    make: v.make,
    model: v.model,
    year: v.year,
    licensePlate: v.license_plate,
    color: v.color,
    dailyRate: Number(v.daily_rate),
    description: v.description,
    imageUrl: v.image_url,
    status: v.status,
  };
}

router.get("/", async (req, res) => {
  try {
    const { status, ownerId, search } = req.query;
    let rows;

    if (search && status && ownerId) {
      const term = `%${search}%`;
      rows = await sql`
        SELECT v.*, u.full_name AS owner_name FROM vehicles v
        JOIN users u ON u.id = v.owner_id
        WHERE v.status = ${status} AND v.owner_id = ${Number(ownerId)}
          AND (v.make ILIKE ${term} OR v.model ILIKE ${term})
        ORDER BY v.id DESC
      `;
    } else if (search && status) {
      const term = `%${search}%`;
      rows = await sql`
        SELECT v.*, u.full_name AS owner_name FROM vehicles v
        JOIN users u ON u.id = v.owner_id
        WHERE v.status = ${status}
          AND (v.make ILIKE ${term} OR v.model ILIKE ${term})
        ORDER BY v.id DESC
      `;
    } else if (status && ownerId) {
      rows = await sql`
        SELECT v.*, u.full_name AS owner_name FROM vehicles v
        JOIN users u ON u.id = v.owner_id
        WHERE v.status = ${status} AND v.owner_id = ${Number(ownerId)}
        ORDER BY v.id DESC
      `;
    } else if (status) {
      rows = await sql`
        SELECT v.*, u.full_name AS owner_name FROM vehicles v
        JOIN users u ON u.id = v.owner_id
        WHERE v.status = ${status}
        ORDER BY v.id DESC
      `;
    } else if (ownerId) {
      rows = await sql`
        SELECT v.*, u.full_name AS owner_name FROM vehicles v
        JOIN users u ON u.id = v.owner_id
        WHERE v.owner_id = ${Number(ownerId)}
        ORDER BY v.id DESC
      `;
    } else {
      rows = await sql`
        SELECT v.*, u.full_name AS owner_name FROM vehicles v
        JOIN users u ON u.id = v.owner_id
        ORDER BY v.id DESC
      `;
    }

    res.json(rows.map(map));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await sql`
    SELECT v.*, u.full_name AS owner_name FROM vehicles v
    JOIN users u ON u.id = v.owner_id WHERE v.id = ${id}
  `;
  if (!row) return res.status(404).json({ error: "Not found" });
  res.json(map(row));
});

router.post("/", auth, role("owner"), async (req, res) => {
  try {
    const d = schema.parse(req.body);
    const [row] = await sql`
      INSERT INTO vehicles (owner_id, make, model, year, license_plate, color, daily_rate, description, image_url)
      VALUES (${req.user.id}, ${d.make}, ${d.model}, ${d.year}, ${d.licensePlate}, ${d.color || null},
        ${d.dailyRate}, ${d.description || null}, ${d.imageUrl || null})
      RETURNING *
    `;
    res.status(201).json(map(row));
  } catch (e) {
    res.status(400).json({ error: e.errors?.[0]?.message || e.message });
  }
});

router.patch("/:id/status", auth, role("admin"), async (req, res) => {
  const status = z.enum(["pending", "approved", "rejected", "unavailable"]).parse(req.body.status);
  const [row] = await sql`UPDATE vehicles SET status = ${status} WHERE id = ${Number(req.params.id)} RETURNING *`;
  if (!row) return res.status(404).json({ error: "Not found" });
  res.json(map(row));
});

router.delete("/:id", auth, role("owner", "admin"), async (req, res) => {
  const id = Number(req.params.id);
  const [v] = await sql`SELECT owner_id FROM vehicles WHERE id = ${id}`;
  if (!v) return res.status(404).json({ error: "Not found" });
  if (req.user.role === "owner" && v.owner_id !== req.user.id) {
    return res.status(403).json({ error: "Not your vehicle" });
  }
  await sql`DELETE FROM vehicles WHERE id = ${id}`;
  res.json({ ok: true });
});

export default router;
