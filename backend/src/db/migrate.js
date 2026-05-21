import "../config.js";
import { sql } from "./pool.js";

/** Add new columns to existing databases */
async function migrate() {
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

  await sql`UPDATE users SET verification_status = 'verified' WHERE role = 'admin' AND verification_status IS NULL`;
  console.log("Migration complete.");
}

migrate().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
