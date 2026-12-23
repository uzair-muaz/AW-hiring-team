/** The address a signed-in person's photo is served from, or null when they have not added one. */
export function photoUrlFor(userId: string, photoKey: string | null | undefined): string | null {
  if (!photoKey) return null;
  // The key changes with every upload, so its tail makes each address safe to cache for a long time.
  const version = photoKey.slice(photoKey.lastIndexOf("/") + 1, photoKey.lastIndexOf(".")).slice(0, 12);
  return `/api/profile/photo/${userId}?v=${version}`;
}

export const PHOTO_MAX_BYTES = 2 * 1024 * 1024;

/** Tells a real JPEG, PNG or WebP from its first bytes; the name and declared type are not trusted. */
export function sniffImage(bytes: Uint8Array): { contentType: string; ext: string } | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { contentType: "image/jpeg", ext: "jpg" };
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return { contentType: "image/png", ext: "png" };
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return { contentType: "image/webp", ext: "webp" };
  }
  return null;
}
