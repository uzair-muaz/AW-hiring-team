import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { isNextResponse, requireSession } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { userProfiles } from "@/lib/db/schema";
import { deleteObject, putObject, storageReady } from "@/lib/storage";
import { PHOTO_MAX_BYTES, photoUrlFor, sniffImage } from "@/lib/storage/photo";

const currentKey = async (userId: string) => {
  const [row] = await db
    .select({ photoKey: userProfiles.photoKey })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  return row?.photoKey ?? null;
};

/** Add or replace the signed-in person's profile photo. */
export async function POST(request: Request) {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  if (!storageReady) {
    return NextResponse.json({ error: "Photo uploads are not set up yet." }, { status: 503 });
  }

  // Refuse an oversized body before reading it. The form adds a little to the file's own size.
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > PHOTO_MAX_BYTES + 64 * 1024) {
    return NextResponse.json({ error: "That photo is too large. The limit is 2 MB." }, { status: 413 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("photo");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Choose a photo to upload." }, { status: 400 });
  }
  if (file.size > PHOTO_MAX_BYTES) {
    return NextResponse.json({ error: "That photo is too large. The limit is 2 MB." }, { status: 413 });
  }

  const body = await file.arrayBuffer();
  const kind = sniffImage(new Uint8Array(body, 0, Math.min(16, body.byteLength)));
  if (!kind) {
    return NextResponse.json({ error: "Use a JPG, PNG or WebP photo." }, { status: 415 });
  }

  const previous = await currentKey(session.sub);
  const key = `avatars/${session.sub}/${randomUUID()}.${kind.ext}`;

  try {
    await putObject(key, body, kind.contentType);
  } catch (error) {
    console.error("Photo upload failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "The photo could not be saved. Try again." }, { status: 502 });
  }

  await db
    .insert(userProfiles)
    .values({ userId: session.sub, photoKey: key })
    .onConflictDoUpdate({ target: userProfiles.userId, set: { photoKey: key, updatedAt: new Date() } });

  if (previous) await deleteObject(previous);

  return NextResponse.json({ photoUrl: photoUrlFor(session.sub, key) });
}

/** Remove the signed-in person's profile photo. */
export async function DELETE() {
  const session = await requireSession();
  if (isNextResponse(session)) return session;

  const previous = await currentKey(session.sub);
  if (previous) {
    await db
      .update(userProfiles)
      .set({ photoKey: null, updatedAt: new Date() })
      .where(eq(userProfiles.userId, session.sub));
    await deleteObject(previous);
  }
  return NextResponse.json({ photoUrl: null });
}
