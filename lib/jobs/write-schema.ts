import { z } from "zod";
import { provisionsSchema } from "@/lib/jobs/provisions";
import { HEADCOUNT_MAX, HEADCOUNT_MIN, HOURS_MAX, HOURS_MIN, PAY_MAX, QUESTIONS_MAX, QUESTION_MAX, QUESTION_MIN } from "@/lib/forms/rules";

/*
 * What the job routes accept. The recruiter's form (lib/forms/schemas.ts) applies the same limits
 * before sending, so these messages are seen only when something slips past it.
 */

const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `Keep ${label} under ${max.toLocaleString("en")} characters`).nullable().optional();

const pay = z.number().int("Pay must be a whole number").min(0, "Pay cannot be negative").max(PAY_MAX, `Pay cannot be more than ${PAY_MAX.toLocaleString("en")}`).nullable().optional();

export const jobFields = {
  title: z.string().trim().min(3, "The job title needs at least 3 characters").max(120, "Keep the job title under 120 characters"),
  description: z.string().trim().min(10, "Describe what the person does, in at least 10 characters").max(8000, "Keep the description under 8,000 characters"),
  requirements: z.string().trim().max(4000, "Keep the requirements under 4,000 characters").optional(),
  companyName: z.string().trim().min(2, "Name the employer").max(120, "Keep the employer's name under 120 characters").optional(),
  category: z.string().trim().min(2, "Choose a sector").max(120).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  city: optionalText(120, "the city"),
  region: optionalText(120, "the region"),
  country: z.string().trim().max(60).optional(),
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional(),
  siteName: optionalText(120, "the workplace"),
  neighborhood: optionalText(120, "the area"),
  shift: z.enum(["morning", "afternoon", "night", "weekend", "split"]).nullable().optional(),
  hoursPerWeek: z.number().int("Hours a week must be a whole number").min(HOURS_MIN, `Hours a week must be between ${HOURS_MIN} and ${HOURS_MAX}`).max(HOURS_MAX, `Hours a week must be between ${HOURS_MIN} and ${HOURS_MAX}`).nullable().optional(),
  headcount: z.number().int("Positions must be a whole number").min(HEADCOUNT_MIN, `Positions to fill must be between ${HEADCOUNT_MIN} and ${HEADCOUNT_MAX}`).max(HEADCOUNT_MAX, `Positions to fill must be between ${HEADCOUNT_MIN} and ${HEADCOUNT_MAX}`).optional(),
  payUnit: z.enum(["hour", "week", "month", "year"]).optional(),
  salaryCurrency: z.enum(["AED", "USD"]).optional(),
  salaryMin: pay,
  salaryMax: pay,
  licenseNote: optionalText(200, "the licence note"),
  provisions: provisionsSchema.optional(),
  benefits: z.string().trim().max(2000, "Keep the benefits under 2,000 characters").optional(),
  contractLength: optionalText(80, "the contract length"),
  hiringThisWeek: z.boolean().optional(),
  experienceNone: z.boolean().optional(),
  workMode: z.enum(["remote", "hybrid", "onsite"]).optional(),
  employmentType: z.enum(["full_time", "part_time", "contract", "internship"]).optional(),
  status: z.enum(["draft", "published", "closed", "archived"]).optional(),
  /** The last moment applications are accepted, as an ISO date-time. Null clears it. */
  applicationDeadline: z.string().datetime({ offset: true, message: "Choose a valid closing date" }).nullable().optional(),
  questions: z
    .array(
      z.object({
        prompt: z.string().trim().min(QUESTION_MIN, `Each screening question needs at least ${QUESTION_MIN} characters`).max(QUESTION_MAX, `Keep each screening question under ${QUESTION_MAX} characters`),
        required: z.boolean().optional(),
      }),
    )
    .max(QUESTIONS_MAX, `A job can have up to ${QUESTIONS_MAX} screening questions`)
    .optional(),
};

export const createJobSchema = z.object(jobFields);

export const patchJobSchema = z.object({
  ...jobFields,
  title: jobFields.title.optional(),
  description: jobFields.description.optional(),
});

/** Checks that span more than one field, run on what the job will be once the change is applied. */
export function jobProblem(job: {
  salaryMin?: number | null;
  salaryMax?: number | null;
  status?: string;
  applicationDeadline?: Date | null;
}): string | null {
  if (job.salaryMin != null && job.salaryMax != null && job.salaryMin > job.salaryMax) {
    return "“Pay from” cannot be more than “Pay to”.";
  }
  if (job.status === "published" && job.applicationDeadline && job.applicationDeadline.getTime() < Date.now()) {
    return "The closing date has passed. Choose a later date or clear it before publishing.";
  }
  return null;
}
