import postgres from "postgres";

// Schema changes need a direct connection, not the pooler. Neon supplies one as DATABASE_URL_UNPOOLED.
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

// "already exists, skipping" notices are expected here, so they are not printed.
const sql = postgres(url, { max: 1, onnotice: () => {} });

async function main() {
  await sql`CREATE EXTENSION IF NOT EXISTS pg_trgm`;
  await sql`CREATE INDEX IF NOT EXISTS jobs_title_trgm_idx ON jobs USING gin (title gin_trgm_ops)`;
  await sql`CREATE INDEX IF NOT EXISTS jobs_company_trgm_idx ON jobs USING gin (company_name gin_trgm_ops)`;
  console.log("pg_trgm extension and trigram indexes ready");

  // Columns added after the first release. Safe to run again: a database made by a current
  // `db:push` already has them. This is how an existing database is brought up to date
  // without `db:push`, which can offer to empty tables on a database that holds data.
  await sql`ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS about text`;
  await sql`ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS photo_key text`;
  await sql`ALTER TABLE user_profiles ALTER COLUMN country DROP DEFAULT`;
  console.log("profile columns up to date");
  await sql.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});