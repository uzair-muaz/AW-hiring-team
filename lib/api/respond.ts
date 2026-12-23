import { NextResponse } from "next/server";
import type { ZodError } from "zod";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Ids arrive in addresses and bodies; anything that is not a UUID would make Postgres throw. */
export const isUuid = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

export const notFound = (what = "Not found") => NextResponse.json({ error: what }, { status: 404 });

/**
 * 400 with the first thing that is wrong, in words a person can act on. Schemas give their own
 * messages for the fields people fill in; anything else falls back to naming the field.
 */
export function invalid(error: ZodError) {
  const issue = error.issues[0];
  const field = issue?.path.filter((part) => typeof part === "string").join(".");
  const custom = issue && !/^(Invalid|Required|Expected|Too |Unrecognized)/i.test(issue.message);
  const message = custom ? issue.message : field ? `Check the “${field}” field.` : "Check the details and try again.";
  return NextResponse.json({ error: message, field: field || undefined }, { status: 400 });
}

/** Postgres error codes worth telling apart. */
export const isUniqueViolation = (error: unknown) => pgCode(error) === "23505";
export const isForeignKeyViolation = (error: unknown) => pgCode(error) === "23503";

function pgCode(error: unknown): string | undefined {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current && typeof current === "object"; depth += 1) {
    const code = (current as { code?: unknown }).code;
    if (typeof code === "string") return code;
    current = (current as { cause?: unknown }).cause;
  }
  return undefined;
}
