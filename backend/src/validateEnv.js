const BAD = [/ep-xxx/i, /user:password@/i, /your-super-secret/i, /your-long-random/i];

export function validateEnv() {
  const errors = [];
  const url = process.env.DATABASE_URL?.trim();

  if (!url) errors.push("DATABASE_URL missing in backend/.env");
  else if (!url.startsWith("postgres")) errors.push("DATABASE_URL must be a PostgreSQL connection string");
  else if (BAD.some((r) => r.test(url))) errors.push("DATABASE_URL is still a placeholder — paste your Neon connection string");

  if (errors.length) {
    console.error("\nConfiguration errors:\n");
    errors.forEach((e, i) => console.error(`  ${i + 1}. ${e}`));
    return false;
  }
  return true;
}
