import dotenv from "dotenv";
dotenv.config();

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "dev-only-jwt-secret";
}
