const PAY_UNIT_LABEL: Record<string, string> = {
  hour: "hour",
  week: "week",
  month: "month",
  year: "year",
};

export function formatPay(job: {
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency?: string | null;
  payUnit?: string | null;
}) {
  if (job.salaryMin == null && job.salaryMax == null) return null;
  const currency = job.salaryCurrency || "AED";
  const number = (value: number) => value.toLocaleString("en");
  const amount =
    job.salaryMin != null && job.salaryMax != null && job.salaryMin !== job.salaryMax
      ? `${number(job.salaryMin)}–${number(job.salaryMax)}`
      : number(job.salaryMin ?? job.salaryMax ?? 0);
  const unit = PAY_UNIT_LABEL[job.payUnit ?? "month"] ?? job.payUnit;
  return unit ? `${currency} ${amount} / ${unit}` : `${currency} ${amount}`;
}

/** ISO date, for exports and anywhere a machine reads it. */
export function formatUtcDate(value: string | null | undefined) {
  if (!value) return "Not posted";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toISOString().slice(0, 10);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** 18 Dec 2026. Read in UTC so the server and the browser agree. */
export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** Today, Yesterday, 3 days ago, then the date. */
export function formatRelative(value: string | null | undefined, now = Date.now()) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const days = Math.floor((now - date.getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 14) return `${days} days ago`;
  return formatDate(value);
}

/** The same, for the middle of a sentence: "today", "3 days ago", "on 7 Dec 2026". */
export function formatAgo(value: string | null | undefined, now = Date.now()) {
  const text = formatRelative(value, now);
  if (text === "Today" || text === "Yesterday" || text.endsWith("ago")) return text.toLowerCase();
  return `on ${text}`;
}

export function formatLocation(job: { neighborhood?: string | null; city?: string | null; region?: string | null }) {
  const parts = [job.neighborhood, job.city].filter(Boolean);
  if (parts.length === 0 && job.region) parts.push(job.region);
  return parts.join(", ") || "Location to be confirmed";
}

export function initials(name: string | null | undefined) {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "–";
  return (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase();
}

/** A job's pay split for a two-line display: "AED 1,500–1,800" over "per month". */
export function payParts(job: Parameters<typeof formatPay>[0]) {
  const text = formatPay(job);
  if (!text) return null;
  const [amount, unit] = text.split(" / ");
  return { amount, unit: unit ? `per ${unit}` : "" };
}

/** True when a date-time has already gone by. */
export function isPast(value: string | null | undefined, now = Date.now()) {
  return value ? new Date(value).getTime() < now : false;
}
