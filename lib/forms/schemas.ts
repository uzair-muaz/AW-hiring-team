import { z } from "zod";

const optionalNumber = z
  .string()
  .trim()
  .refine((value) => value === "" || Number.isFinite(Number(value)), "Enter a number");

export const jobSearchSchema = z.object({
  q: z.string().trim().max(120),
  category: z.string(),
  workMode: z.enum(["any", "remote", "hybrid", "onsite"]),
  remoteOnly: z.boolean(),
});

export const applySchema = z.object({
  coverNote: z.string().trim().max(4000, "Keep the note under 4000 characters"),
});

export const profileSchema = z.object({
  displayName: z.string().trim().max(120),
  headline: z.string().trim().max(200),
  city: z.string().trim().max(120),
  region: z.string().trim().max(120),
  lat: optionalNumber,
  lng: optionalNumber,
  skills: z.string().trim(),
  yearsExperience: optionalNumber,
  categories: z.string().trim(),
  remote: z.boolean(),
  hybrid: z.boolean(),
  onsite: z.boolean(),
  salaryMin: optionalNumber,
  salaryMax: optionalNumber,
  openToRelocate: z.boolean(),
});

export const newJobSchema = z.object({
  title: z.string().trim().min(3, "Title needs at least 3 characters"),
  description: z.string().trim().min(10, "Add a short description"),
  requirements: z.string().trim(),
  category: z.string().trim().min(2, "Choose a category"),
  city: z.string().trim(),
  region: z.string().trim(),
  lat: optionalNumber,
  lng: optionalNumber,
  workMode: z.enum(["remote", "hybrid", "onsite"]),
  employmentType: z.enum(["full_time", "part_time", "contract", "internship"]),
  salaryMin: optionalNumber,
  salaryMax: optionalNumber,
  publish: z.boolean(),
});

export const JOB_CATEGORIES = [
  "Engineering",
  "Design",
  "Data",
  "Product",
  "Operations",
  "Customer",
  "Marketing",
] as const;

export function splitList(value: string) {
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

export function toNumber(value: string) {
  return value.trim() === "" ? null : Number(value);
}