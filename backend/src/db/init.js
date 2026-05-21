import "../config.js";
import { validateEnv } from "../validateEnv.js";
import { sql } from "./pool.js";
import bcrypt from "bcryptjs";

async function main() {
  if (!validateEnv()) process.exit(1);

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      full_name VARCHAR(255) NOT NULL,
      phone VARCHAR(50),
      role VARCHAR(20) NOT NULL CHECK (role IN ('customer', 'owner', 'admin')),
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS vehicles (
      id SERIAL PRIMARY KEY,
      owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      make VARCHAR(100) NOT NULL,
      model VARCHAR(100) NOT NULL,
      year INTEGER NOT NULL,
      license_plate VARCHAR(20) NOT NULL,
      color VARCHAR(50),
      daily_rate DECIMAL(10,2) NOT NULL,
      description TEXT,
      image_url TEXT,
      status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending','approved','rejected','unavailable')),
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
      customer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      total_price DECIMAL(10,2) NOT NULL,
      status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending','confirmed','active','completed','cancelled')),
      notes TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      CHECK (end_date > start_date)
    )
  `;

  const admins = await sql`SELECT id FROM users WHERE role = 'admin' LIMIT 1`;
  if (!admins.length) {
    const hash = await bcrypt.hash("admin123", 10);
    await sql`
      INSERT INTO users (email, password_hash, full_name, role)
      VALUES ('admin@jlrfleetlink.com', ${hash}, 'System Admin', 'admin')
    `;
    console.log("Admin: admin@jlrfleetlink.com / admin123");
  }

  console.log("Database ready.");
}

main().catch((e) => {
  console.error("DB init failed:", e.message);
  process.exit(1);
});
