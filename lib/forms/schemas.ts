import { z } from "zod";
import { industries, originCountries } from "@/lib/site";

const optionalNumber = z
  .string()
  .trim()
  .refine((value) => value === "" || Number.isFinite(Number(value)), "Enter a number");

export const jobSearchSchema = z.object({
  q: z.string().trim().max(120),
  category: z.string(),
  workMode: z.enum(["any", "remote", "hybrid", "onsite"]),
  shift: z.string(),
  hiringThisWeek: z.boolean(),
  remoteOnly: z.boolean(),
});

export const applySchema = z.object({
  phone: z.string().trim().min(6, "Add a phone number").max(40),
  neighborhood: z.string().trim().min(2, "Add the town or area you live in").max(120),
  morning: z.boolean(),
  afternoon: z.boolean(),
  night: z.boolean(),
  weekend: z.boolean(),
  coverNote: z.string().trim().max(4000, "Keep the note under 4000 characters"),
});

export const SHIFT_OPTIONS = ["morning", "afternoon", "night", "weekend"] as const;

export const profileSchema = z.object({
  displayName: z.string().trim().max(120),
  headline: z.string().trim().max(200),
  phone: z.string().trim().max(40),
  neighborhood: z.string().trim().max(120),
  languages: z.string().trim().max(200),
  city: z.string().trim().max(120),
  region: z.string().trim().max(120),
  country: z.string().trim().max(120),
  lat: optionalNumber,
  lng: optionalNumber,
  skills: z.string().trim(),
  yearsExperience: optionalNumber,
  categories: z.string().trim(),
  remote: z.boolean(),
  hybrid: z.boolean(),
  onsite: z.boolean(),
  morning: z.boolean(),
  afternoon: z.boolean(),
  night: z.boolean(),
  weekend: z.boolean(),
  salaryMin: optionalNumber,
  salaryMax: optionalNumber,
  openToRelocate: z.boolean(),
});

/**
 * The sectors AW recruits for. One list for the landing page and the portal: it comes from
 * `industries` in lib/site.ts, and a job's `category` holds one of these titles.
 */
export const JOB_SECTORS: readonly string[] = industries.map((industry) => industry.title);
export const JOB_FAMILIES = JOB_SECTORS;
export const JOB_CATEGORIES = JOB_SECTORS;

/** Where candidates come from, for the profile's country field. */
export const HOME_COUNTRIES: readonly string[] = originCountries;

export const PAY_UNITS = ["month", "hour", "week", "year"] as const;
export const PAY_UNIT_LABEL: Record<(typeof PAY_UNITS)[number], string> = {
  month: "Per month",
  hour: "Per hour",
  week: "Per week",
  year: "Per year",
};
export const PAY_CURRENCIES = ["AED", "USD"] as const;
export const JOB_SHIFTS = ["morning", "afternoon", "night", "weekend", "split"] as const;
export const SHIFT_LABEL: Record<string, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  night: "Night",
  weekend: "Weekend",
  split: "Rotating",
};
export const EMPLOYMENT_LABEL: Record<string, string> = {
  full_time: "Full time",
  part_time: "Part time",
  contract: "Fixed-term contract",
  internship: "Traineeship",
};

export const newJobSchema = z.object({
  title: z.string().trim().min(3, "Title needs at least 3 characters"),
  description: z.string().trim().min(10, "Add a short description"),
  requirements: z.string().trim(),
  companyName: z.string().trim().min(2, "Name the employer").max(120),
  category: z.string().trim().min(2, "Choose a sector"),
  siteName: z.string().trim().max(120),
  neighborhood: z.string().trim().max(120),
  city: z.string().trim(),
  region: z.string().trim(),
  shift: z.enum(["morning", "afternoon", "night", "weekend", "split"]),
  hoursPerWeek: optionalNumber,
  headcount: optionalNumber,
  payUnit: z.enum(PAY_UNITS),
  salaryCurrency: z.enum(PAY_CURRENCIES),
  salaryMin: optionalNumber,
  salaryMax: optionalNumber,
  licenseNote: z.string().trim().max(200),
  workMode: z.enum(["remote", "hybrid", "onsite"]),
  employmentType: z.enum(["full_time", "part_time", "contract", "internship"]),
  hiringThisWeek: z.boolean(),
  experienceNone: z.boolean(),
  publish: z.boolean(),
});

export function splitList(value: string) {
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

export function toNumber(value: string) {
  return value.trim() === "" ? null : Number(value);
}