import { Router } from "express";
import { z } from "zod";
import { sql } from "../db/pool.js";
import { auth, role } from "../middleware/auth.js";
import { requireVerifiedUser } from "../middleware/verified.js";

const router = Router();

const schema = z.object({
  make: z.string().min(1),
  model: z.string().min(1),
  year: z.coerce.number().int().min(1990).max(2030),
  licensePlate: z.string().min(1),
  color: z.string().optional(),
  dailyRate: z.coerce.number().positive(),
  description: z.string().optional(),
  photoOwnerSelfie: z.string().url(),
  photoFront: z.string().url(),
  photoBack: z.string().url(),
  photoInterior: z.string().url(),
  photoExtra: z.string().url(),
});

function map(v) {
  const photos = {
    ownerSelfie: v.photo_owner_selfie,
    front: v.photo_front || v.image_url,
    back: v.photo_back,
    interior: v.photo_interior,
    extra: v.photo_extra,
  };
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
    imageUrl: photos.front,
    photos,
    status: v.status,
    available: v.available !== false,
  };
}

router.get("/", async (req, res) => {
  try {
    const status = req.query.status || "approved";
    const ownerId = req.query.ownerId ? Number(req.query.ownerId) : null;
    const search = req.query.search ? `%${req.query.search}%` : null;
    const startDate = req.query.startDate || null;
    const endDate = req.query.endDate || null;
    const sort = req.query.sort || "price_asc";
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;

    const onlyAvailable = !!(startDate && endDate);

    let rows;
    if (onlyAvailable) {
      rows = await sql`
        SELECT v.*, u.full_name AS owner_name, true AS available
        FROM vehicles v
        JOIN users u ON u.id = v.owner_id
        WHERE v.status = ${status}
          AND (${ownerId}::int IS NULL OR v.owner_id = ${ownerId})
          AND (${search}::text IS NULL OR v.make ILIKE ${search} OR v.model ILIKE ${search} OR v.license_plate ILIKE ${search})
          AND (${minPrice}::float IS NULL OR v.daily_rate >= ${minPrice})
          AND (${maxPrice}::float IS NULL OR v.daily_rate <= ${maxPrice})
          AND NOT EXISTS (
            SELECT 1 FROM bookings b
            WHERE b.vehicle_id = v.id
              AND b.status IN ('pending','confirmed','active')
              AND b.start_date <= ${endDate}::date AND b.end_date >= ${startDate}::date
          )
        ORDER BY v.daily_rate ASC
      `;
    } else if (sort === "price_desc") {
      rows = await sql`
        SELECT v.*, u.full_name AS owner_name, true AS available
        FROM vehicles v JOIN users u ON u.id = v.owner_id
        WHERE v.status = ${status}
          AND (${ownerId}::int IS NULL OR v.owner_id = ${ownerId})
          AND (${search}::text IS NULL OR v.make ILIKE ${search} OR v.model ILIKE ${search} OR v.license_plate ILIKE ${search})
          AND (${minPrice}::float IS NULL OR v.daily_rate >= ${minPrice})
          AND (${maxPrice}::float IS NULL OR v.daily_rate <= ${maxPrice})
        ORDER BY v.daily_rate DESC
      `;
    } else if (sort === "price_asc") {
      rows = await sql`
        SELECT v.*, u.full_name AS owner_name, true AS available
        FROM vehicles v JOIN users u ON u.id = v.owner_id
        WHERE v.status = ${status}
          AND (${ownerId}::int IS NULL OR v.owner_id = ${ownerId})
          AND (${search}::text IS NULL OR v.make ILIKE ${search} OR v.model ILIKE ${search} OR v.license_plate ILIKE ${search})
          AND (${minPrice}::float IS NULL OR v.daily_rate >= ${minPrice})
          AND (${maxPrice}::float IS NULL OR v.daily_rate <= ${maxPrice})
        ORDER BY v.daily_rate ASC
      `;
    } else {
      rows = await sql`
        SELECT v.*, u.full_name AS owner_name, true AS available
        FROM vehicles v JOIN users u ON u.id = v.owner_id
        WHERE v.status = ${status}
          AND (${ownerId}::int IS NULL OR v.owner_id = ${ownerId})
          AND (${search}::text IS NULL OR v.make ILIKE ${search} OR v.model ILIKE ${search} OR v.license_plate ILIKE ${search})
          AND (${minPrice}::float IS NULL OR v.daily_rate >= ${minPrice})
          AND (${maxPrice}::float IS NULL OR v.daily_rate <= ${maxPrice})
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
  const { startDate, endDate } = req.query;
  const [row] = await sql`
    SELECT v.*, u.full_name AS owner_name,
      CASE WHEN ${startDate}::text IS NULL OR ${endDate}::text IS NULL THEN true
      ELSE NOT EXISTS (
        SELECT 1 FROM bookings b WHERE b.vehicle_id = v.id
          AND b.status IN ('pending','confirmed','active')
          AND b.start_date <= ${endDate}::date AND b.end_date >= ${startDate}::date
      ) END AS available
    FROM vehicles v JOIN users u ON u.id = v.owner_id WHERE v.id = ${id}
  `;
  if (!row) return res.status(404).json({ error: "Not found" });
  res.json(map(row));
});

router.post("/", auth, role("owner"), requireVerifiedUser, async (req, res) => {
  try {
    const d = schema.parse(req.body);
    const [row] = await sql`
      INSERT INTO vehicles (
        owner_id, make, model, year, license_plate, color, daily_rate, description,
        image_url, photo_owner_selfie, photo_front, photo_back, photo_interior, photo_extra
      )
      VALUES (
        ${req.user.id}, ${d.make}, ${d.model}, ${d.year}, ${d.licensePlate}, ${d.color || null},
        ${d.dailyRate}, ${d.description || null}, ${d.photoFront},
        ${d.photoOwnerSelfie}, ${d.photoFront}, ${d.photoBack}, ${d.photoInterior}, ${d.photoExtra}
      )
      RETURNING *
    `;
    res.status(201).json(map({ ...row, owner_name: null }));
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
