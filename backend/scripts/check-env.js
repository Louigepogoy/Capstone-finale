import dotenv from "dotenv";
import { validateEnv } from "../src/validateEnv.js";

dotenv.config();
process.exit(validateEnv() ? 0 : 1);
