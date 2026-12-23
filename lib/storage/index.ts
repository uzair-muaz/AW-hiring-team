import { promises as fs } from "node:fs";
import path from "node:path";
import { AwsClient } from "aws4fetch";
import { r2Configured } from "@/lib/features";
import { photoUrlFor } from "./photo";

/**
 * Where uploaded files (profile photos) are kept. Storage is off until it is configured, and
 * while it is off the portal does not offer photo upload at all (see lib/features.ts).
 *
 * Cloudflare R2: a private bucket, reached with the S3 API. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID,
 * R2_SECRET_ACCESS_KEY and R2_BUCKET. The bucket stays private: files are only ever read back
 * through the app, which checks who is asking.
 *
 * Local disk: set UPLOADS_DIR to a folder (for example `.uploads` while developing). Use this in
 * production only if the folder is on a disk that survives deploys; serverless hosts throw local
 * files away.
 */

type Stored = { body: ArrayBuffer; contentType: string };

const r2 = (() => {
  if (!r2Configured()) return null;
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
  return {
    client: new AwsClient({
      accessKeyId: R2_ACCESS_KEY_ID!.trim(),
      secretAccessKey: R2_SECRET_ACCESS_KEY!.trim(),
      service: "s3",
      region: "auto",
    }),
    base: `https://${R2_ACCOUNT_ID!.trim()}.r2.cloudflarestorage.com/${R2_BUCKET!.trim()}`,
  };
})();

const localDir = process.env.UPLOADS_DIR?.trim() ? path.resolve(process.env.UPLOADS_DIR.trim()) : null;

export const storageReady = Boolean(r2 || localDir);

/** A person's photo address, or null when they have none or storage is switched off. */
export const photoUrl = (userId: string, photoKey: string | null | undefined) => (storageReady ? photoUrlFor(userId, photoKey) : null);

/** Keys are made by the app (never taken from a request), but keep them to a safe alphabet anyway. */
function safeKey(key: string): string {
  if (!/^[a-z0-9][a-z0-9/_.-]{0,200}$/i.test(key) || key.includes("..")) {
    throw new Error("Invalid storage key");
  }
  return key;
}

const objectUrl = (key: string) => `${r2!.base}/${safeKey(key).split("/").map(encodeURIComponent).join("/")}`;

export async function putObject(key: string, body: ArrayBuffer, contentType: string): Promise<void> {
  if (r2) {
    const res = await r2.client.fetch(objectUrl(key), {
      method: "PUT",
      body,
      headers: { "Content-Type": contentType },
    });
    if (!res.ok) throw new Error(`Storage refused the upload (${res.status})`);
    return;
  }
  if (!localDir) throw new Error("File storage is not set up");
  const file = path.join(localDir, safeKey(key));
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, Buffer.from(body));
  await fs.writeFile(`${file}.type`, contentType);
}

export async function getObject(key: string): Promise<Stored | null> {
  if (r2) {
    const res = await r2.client.fetch(objectUrl(key));
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Storage could not read the file (${res.status})`);
    return {
      body: await res.arrayBuffer(),
      contentType: res.headers.get("Content-Type") ?? "application/octet-stream",
    };
  }
  if (!localDir) return null;
  const file = path.join(localDir, safeKey(key));
  try {
    const [data, type] = await Promise.all([fs.readFile(file), fs.readFile(`${file}.type`, "utf8")]);
    return { body: data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer, contentType: type.trim() };
  } catch {
    return null;
  }
}

/** Removing an old file is tidying up: a failure here must never fail the request that caused it. */
export async function deleteObject(key: string): Promise<void> {
  try {
    if (r2) {
      await r2.client.fetch(objectUrl(key), { method: "DELETE" });
      return;
    }
    if (!localDir) return;
    const file = path.join(localDir, safeKey(key));
    await Promise.all([fs.rm(file, { force: true }), fs.rm(`${file}.type`, { force: true })]);
  } catch {
    // Left behind; harmless.
  }
}
