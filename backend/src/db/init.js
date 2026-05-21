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
      license_number VARCHAR(50),
      license_front_url TEXT,
      license_back_url TEXT,
      selfie_url TEXT,
      verification_status VARCHAR(20) DEFAULT 'pending'
        CHECK (verification_status IN ('pending','verified','rejected')),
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
      photo_owner_selfie TEXT,
      photo_front TEXT,
      photo_back TEXT,
      photo_interior TEXT,
      photo_extra TEXT,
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

  // migrate existing DBs
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS license_number VARCHAR(50)`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS license_front_url TEXT`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS license_back_url TEXT`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS selfie_url TEXT`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_status VARCHAR(20) DEFAULT 'pending'`;
  await sql`ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS photo_owner_selfie TEXT`;
  await sql`ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS photo_front TEXT`;
  await sql`ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS photo_back TEXT`;
  await sql`ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS photo_interior TEXT`;
  await sql`ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS photo_extra TEXT`;

  const admins = await sql`SELECT id FROM users WHERE role = 'admin' LIMIT 1`;
  if (!admins.length) {
    const hash = await bcrypt.hash("admin123", 10);
    await sql`
      INSERT INTO users (email, password_hash, full_name, role, verification_status)
      VALUES ('admin@jlrfleetlink.com', ${hash}, 'System Admin', 'admin', 'verified')
    `;
    console.log("Admin: admin@jlrfleetlink.com / admin123");
  } else {
    await sql`UPDATE users SET verification_status = 'verified' WHERE role = 'admin'`;
  }

  console.log("Database ready.");
}

main().catch((e) => {
  console.error("DB init failed:", e.message);
  process.exit(1);
});
