import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

/**
 * A hosted database is reached through its connection pooler (on Neon, a host name with "-pooler").
 * The pooler hands each transaction to whichever server connection is free, and a prepared
 * statement belongs to one connection, so prepared statements are switched off there.
 */
function throughPooler(url: string) {
  try {
    return new URL(url).hostname.includes("-pooler");
  } catch {
    return false;
  }
}

const client = postgres(connectionString, { max: 10, prepare: !throughPooler(connectionString) });

export const db = drizzle(client, { schema });