import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

const sql = postgres(url, { max: 1 });

async function main() {
  await sql`CREATE EXTENSION IF NOT EXISTS pg_trgm`;
  await sql`CREATE INDEX IF NOT EXISTS jobs_title_trgm_idx ON jobs USING gin (title gin_trgm_ops)`;
  await sql`CREATE INDEX IF NOT EXISTS jobs_company_trgm_idx ON jobs USING gin (company_name gin_trgm_ops)`;
  console.log("pg_trgm extension and trigram indexes ready");
  await sql.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});