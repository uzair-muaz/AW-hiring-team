import { z } from "zod";
import { provisionsSchema } from "@/lib/jobs/provisions";
import { homeCountries, industries } from "@/lib/site";
import {
  ANSWER_MAX,
  HEADCOUNT_MAX,
  HEADCOUNT_MIN,
  HOURS_MAX,
  HOURS_MIN,
  LANGUAGES_MAX,
  PAY_MAX,
  PHONE_MESSAGE,
  QUESTIONS_MAX,
  QUESTION_MAX,
  QUESTION_MIN,
  SKILLS_MAX,
  YEARS_MAX,
  isPhone,
  phone,
} from "@/lib/forms/rules";

/** A whole number typed into a text box, inside a range. Empty is allowed unless `required`. */
const wholeNumber = (label: string, min: number, max: number, required = false) =>
  z
    .string()
    .trim()
    .refine((value) => (value === "" ? !required : /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max), {
      message: `${label} must be a whole number from ${min.toLocaleString("en")} to ${max.toLocaleString("en")}`,
    });

const list = (label: string, maxItems: number, maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxItems * (maxLength + 2), `Keep ${label} shorter`)
    .refine((value) => value.split(",").filter((part) => part.trim()).length <= maxItems, `List up to ${maxItems} ${label}`)
    .refine((value) => value.split(",").every((part) => part.trim().length <= maxLength), `Keep each of the ${label} under ${maxLength} characters`);

export { ANSWER_MAX, QUESTIONS_MAX };

const optionalNumber = z
  .string()
  .trim()
  .refine((value) => value === "" || Number.isFinite(Number(value)), "Enter a number");

const email = z.string().trim().min(1, "Enter your email address").max(254, "That email address is too long").email("Enter a valid email address, like name@example.com");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

/** bcrypt reads only the first 72 bytes of a password, so longer ones are refused, not silently cut. */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;
export const newPassword = z
  .string()
  .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters`)
  .refine((value) => new TextEncoder().encode(value).length <= PASSWORD_MAX, `Use ${PASSWORD_MAX} characters or fewer`);

export const registerSchema = z.object({
  displayName: z.string().trim().min(2, "Enter your full name").max(120, "Keep your name under 120 characters"),
  email,
  password: newPassword,
});

export const jobSearchSchema = z.object({
  q: z.string().trim().max(120),
  category: z.string(),
  workMode: z.enum(["any", "remote", "hybrid", "onsite"]),
  shift: z.string(),
  hiringThisWeek: z.boolean(),
  remoteOnly: z.boolean(),
});

export const applySchema = z.object({
  phone,
  neighborhood: z.string().trim().min(2, "Add the town or area you live in").max(120, "Keep the area under 120 characters"),
  morning: z.boolean(),
  afternoon: z.boolean(),
  night: z.boolean(),
  weekend: z.boolean(),
  coverNote: z.string().trim().max(4000, "Keep the note under 4,000 characters"),
});

export const SHIFT_OPTIONS = ["morning", "afternoon", "night", "weekend"] as const;

export const profileSchema = z
  .object({
    displayName: z.string().trim().min(2, "Enter your full name").max(120, "Keep your name under 120 characters"),
    headline: z.string().trim().max(200, "Keep this line under 200 characters"),
    about: z.string().trim().max(1500, "Keep this under 1,500 characters"),
    phone: z.string().trim().max(40, PHONE_MESSAGE).refine((value) => value === "" || isPhone(value), PHONE_MESSAGE),
    neighborhood: z.string().trim().max(120, "Keep the area under 120 characters"),
    languages: list("languages", LANGUAGES_MAX, 40),
    city: z.string().trim().max(120, "Keep the city under 120 characters"),
    region: z.string().trim().max(120),
    country: z.string().trim().max(120),
    lat: optionalNumber,
    lng: optionalNumber,
    skills: list("skills", SKILLS_MAX, 60),
    yearsExperience: wholeNumber("Years of experience", 0, YEARS_MAX),
    categories: z.string().trim(),
    remote: z.boolean(),
    hybrid: z.boolean(),
    onsite: z.boolean(),
    morning: z.boolean(),
    afternoon: z.boolean(),
    night: z.boolean(),
    weekend: z.boolean(),
    salaryMin: wholeNumber("Pay", 0, PAY_MAX),
    salaryMax: wholeNumber("Pay", 0, PAY_MAX),
    openToRelocate: z.boolean(),
  })
  .refine((values) => values.salaryMin === "" || values.salaryMax === "" || Number(values.salaryMin) <= Number(values.salaryMax), {
    path: ["salaryMax"],
    message: "This cannot be less than the “from” figure",
  });

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ newPassword, confirm: z.string() })
  .refine((values) => values.newPassword === values.confirm, { path: ["confirm"], message: "The two passwords do not match" });

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string(),
    newPassword,
    confirm: z.string(),
  })
  .refine((values) => values.newPassword === values.confirm, { path: ["confirm"], message: "The two passwords do not match" });

/** The sectors, from `industries` in lib/site.ts. A job's `category` holds one of these titles. */
export const JOB_SECTORS: readonly string[] = industries.map((industry) => industry.title);

/** Where candidates come from, for the profile's country field. */
export const HOME_COUNTRIES: readonly string[] = homeCountries;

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

export const newJobSchema = z
  .object({
    title: z.string().trim().min(3, "The title needs at least 3 characters").max(120, "Keep the title under 120 characters"),
    description: z.string().trim().min(10, "Describe what the person does, in at least 10 characters").max(8000, "Keep the description under 8,000 characters"),
    requirements: z.string().trim().max(4000, "Keep the requirements under 4,000 characters"),
    companyName: z.string().trim().min(2, "Name the employer").max(120, "Keep the employer's name under 120 characters"),
    category: z.string().trim().min(2, "Choose a sector"),
    siteName: z.string().trim().max(120, "Keep the workplace under 120 characters"),
    neighborhood: z.string().trim().max(120, "Keep the area under 120 characters"),
    city: z.string().trim().min(2, "Name the city").max(120, "Keep the city under 120 characters"),
    region: z.string().trim().max(120),
    shift: z.enum(["morning", "afternoon", "night", "weekend", "split"]),
    hoursPerWeek: wholeNumber("Hours a week", HOURS_MIN, HOURS_MAX),
    headcount: wholeNumber("Positions to fill", HEADCOUNT_MIN, HEADCOUNT_MAX, true),
    payUnit: z.enum(PAY_UNITS),
    salaryCurrency: z.enum(PAY_CURRENCIES),
    salaryMin: wholeNumber("Pay", 0, PAY_MAX),
    salaryMax: wholeNumber("Pay", 0, PAY_MAX),
    licenseNote: z.string().trim().max(200, "Keep this under 200 characters"),
    provisions: provisionsSchema,
    benefits: z.string().trim().max(2000, "Keep this under 2,000 characters"),
    contractLength: z.string().trim().max(80, "Keep the contract length under 80 characters"),
    /** yyyy-mm-dd from the date box, or empty for no closing date. */
    deadline: z.string().trim().refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), "Choose a date"),
    questions: z
      .string()
      .refine((value) => questionLines(value).length <= QUESTIONS_MAX, `Ask up to ${QUESTIONS_MAX} questions`)
      .refine((value) => questionLines(value).every((line) => line.length >= QUESTION_MIN), `Each question needs at least ${QUESTION_MIN} characters`)
      .refine((value) => questionLines(value).every((line) => line.length <= QUESTION_MAX), `Keep each question under ${QUESTION_MAX} characters`),
    workMode: z.enum(["remote", "hybrid", "onsite"]),
    employmentType: z.enum(["full_time", "part_time", "contract", "internship"]),
    hiringThisWeek: z.boolean(),
    experienceNone: z.boolean(),
    publish: z.boolean(),
  })
  .refine((values) => values.salaryMin === "" || values.salaryMax === "" || Number(values.salaryMin) <= Number(values.salaryMax), {
    path: ["salaryMax"],
    message: "“Pay to” cannot be less than “Pay from”",
  });

/** Screening questions are typed one per line. */
export function questionLines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/** The Gulf is four hours ahead of UTC; a closing date runs to the end of that day there. */
export const deadlineToIso = (date: string) => new Date(`${date}T23:59:59+04:00`).toISOString();
export const deadlineToDate = (iso: string | null | undefined) =>
  iso ? new Date(new Date(iso).getTime() + 4 * 3_600_000).toISOString().slice(0, 10) : "";

export function splitList(value: string) {
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

export function toNumber(value: string) {
  return value.trim() === "" ? null : Number(value);
}