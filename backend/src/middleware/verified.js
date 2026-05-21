import { sql } from "../db/pool.js";

export async function requireVerifiedUser(req, res, next) {
  const [user] = await sql`
    SELECT verification_status, role FROM users WHERE id = ${req.user.id}
  `;
  if (!user) return res.status(404).json({ error: "User not found" });
  if (user.role === "admin") return next();
  if (user.verification_status !== "verified") {
    return res.status(403).json({
      error: "Account not verified. Wait for admin to approve your license, or contact support.",
      verificationStatus: user.verification_status,
    });
  }
  next();
}
