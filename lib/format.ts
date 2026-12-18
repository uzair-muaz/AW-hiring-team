export function formatUtcDate(value: string | null | undefined) {
  if (!value) return "Not posted";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toISOString().slice(0, 10);
}