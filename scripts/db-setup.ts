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

  await sql`ALTER TABLE jobs ADD COLUMN IF NOT EXISTS benefits text NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE jobs ADD COLUMN IF NOT EXISTS contract_length text`;
  await sql`ALTER TABLE jobs ADD COLUMN IF NOT EXISTS provisions jsonb NOT NULL DEFAULT '{}'::jsonb`;
  console.log("job columns up to date");

  await sql`CREATE TABLE IF NOT EXISTS employer_enquiries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name text NOT NULL,
    contact_name text NOT NULL,
    email text NOT NULL,
    message text NOT NULL DEFAULT '',
    country text,
    created_at timestamptz NOT NULL DEFAULT now()
  )`;
  await sql`ALTER TABLE employer_enquiries ALTER COLUMN message SET DEFAULT ''`;
  await sql`ALTER TABLE employer_enquiries ADD COLUMN IF NOT EXISTS phone text`;
  await sql`ALTER TABLE employer_enquiries ADD COLUMN IF NOT EXISTS industry text`;
  await sql`ALTER TABLE employer_enquiries ADD COLUMN IF NOT EXISTS roles text NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE employer_enquiries ADD COLUMN IF NOT EXISTS headcount integer`;
  await sql`ALTER TABLE employer_enquiries ADD COLUMN IF NOT EXISTS timeline text`;
  await sql`ALTER TABLE employer_enquiries ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'new'`;
  await sql`CREATE INDEX IF NOT EXISTS employer_enquiries_created_idx ON employer_enquiries (created_at)`;
  console.log("employer enquiries table ready");

  await sql`CREATE TABLE IF NOT EXISTS interviews (
    application_id uuid PRIMARY KEY REFERENCES applications(id) ON DELETE CASCADE,
    starts_at timestamptz NOT NULL,
    format text NOT NULL,
    place text,
    details text,
    response text NOT NULL DEFAULT 'pending',
    response_note text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`;
  console.log("interviews table ready");

  await sql`CREATE TABLE IF NOT EXISTS offer_reports (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    source text NOT NULL,
    reference text,
    asked_for_money boolean NOT NULL DEFAULT false,
    details text NOT NULL,
    reporter_name text,
    reporter_contact text,
    status text NOT NULL DEFAULT 'new',
    created_at timestamptz NOT NULL DEFAULT now()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS offer_reports_created_idx ON offer_reports (created_at)`;
  console.log("offer reports table ready");
  await sql.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});