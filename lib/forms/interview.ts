import { z } from "zod";

/** Rules for arranging an interview, used by the recruiter's form and by /api/applications/[id]/interview. */

export const INTERVIEW_FORMATS = ["video", "phone", "in_person"] as const;
export type InterviewFormat = (typeof INTERVIEW_FORMATS)[number];
export const INTERVIEW_FORMAT_LABEL: Record<InterviewFormat, string> = { video: "Video call", phone: "Phone call", in_person: "In person" };
/** What the place field holds for each format. */
export const INTERVIEW_PLACE: Record<InterviewFormat, { label: string; placeholder: string }> = {
  video: { label: "Link to the call", placeholder: "https://" },
  phone: { label: "Number we will call from", placeholder: "+971 4 000 0000" },
  in_person: { label: "Address", placeholder: "Building, street and city" },
};

export const INTERVIEW_RESPONSES = ["pending", "confirmed", "change_requested"] as const;
export type InterviewResponse = (typeof INTERVIEW_RESPONSES)[number];
export const INTERVIEW_RESPONSE_LABEL: Record<InterviewResponse, string> = {
  pending: "Waiting for a reply",
  confirmed: "Confirmed",
  change_requested: "Asked for another time",
};

const YEAR = 366 * 86_400_000;

export const interviewSchema = z.object({
  startsAt: z
    .string()
    .datetime({ offset: true, message: "Choose the date and the time" })
    .refine((value) => new Date(value).getTime() > Date.now(), "Choose a time that has not passed")
    .refine((value) => new Date(value).getTime() < Date.now() + YEAR, "Choose a date within the next year"),
  format: z.enum(INTERVIEW_FORMATS),
  place: z.string().trim().max(500, "Keep the link or address under 500 characters"),
  details: z.string().trim().max(2000, "Keep the instructions under 2,000 characters"),
});

export const interviewReplySchema = z
  .object({
    response: z.enum(["confirmed", "change_requested"]),
    note: z.string().trim().max(500, "Keep this under 500 characters").optional(),
  })
  .refine((value) => value.response === "confirmed" || (value.note ?? "").length >= 3, { path: ["note"], message: "Say which days and times suit you" });

/*
 * Times. The recruiter types Gulf time. The countries AW-TEAM recruits in are an hour behind it, and neither side
 * changes its clocks, so both times are always shown, each with its city.
 */
const HOUR = 3_600_000;
const GULF = 4;
const EAST_AFRICA = 3;
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const clock = (iso: string, offset: number) => new Date(new Date(iso).getTime() + offset * HOUR).toISOString();
const day = (local: string) => {
  const date = new Date(local);
  return `${DAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
};

/** "Mon 28 Dec, 10:00 in Dubai (09:00 in Nairobi)", or the other way round for the candidate. */
export function interviewTime(iso: string, reader: "recruiter" | "candidate") {
  const dubai = { local: clock(iso, GULF), city: "Dubai" };
  const nairobi = { local: clock(iso, EAST_AFRICA), city: "Nairobi" };
  const [first, second] = reader === "recruiter" ? [dubai, nairobi] : [nairobi, dubai];
  const time = (local: string) => local.slice(11, 16);
  const otherDay = first.local.slice(0, 10) === second.local.slice(0, 10) ? "" : `${day(second.local)}, `;
  return {
    day: day(first.local),
    time: `${time(first.local)} in ${first.city}`,
    other: `${otherDay}${time(second.local)} in ${second.city}`,
    full: `${day(first.local)}, ${time(first.local)} in ${first.city} (${otherDay}${time(second.local)} in ${second.city})`,
    short: `${day(first.local)}, ${time(first.local)}`,
  };
}

/** The date and time boxes hold Gulf time. */
export const gulfToIso = (date: string, time: string) => {
  const value = new Date(`${date}T${time}:00+04:00`);
  return Number.isNaN(value.getTime()) ? "" : value.toISOString();
};
export const isoToGulf = (iso: string) => ({ date: clock(iso, GULF).slice(0, 10), time: clock(iso, GULF).slice(11, 16) });
