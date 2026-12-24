/** The reference a candidate can quote or check: AWT- and the first eight characters of the job's id. */
export const jobReference = (id: string) => `AWT-${id.slice(0, 8).toUpperCase()}`;

/** The eight characters of a typed reference, or null. Forgives spaces, dashes, small letters, and O and I for 0 and 1. */
export function parseReference(text: string): string | null {
  const code = text
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .replace(/^AWT/, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
  return /^[0-9A-F]{8}$/.test(code) ? code.toLowerCase() : null;
}
