import { z } from "zod";

export const jobShapeSchema = {
  siteName: z.string().max(120).nullable().optional(),
  neighborhood: z.string().max(120).nullable().optional(),
  shift: z.enum(["morning", "afternoon", "night", "weekend", "split"]).nullable().optional(),
  hoursPerWeek: z.number().int().min(1).max(80).nullable().optional(),
  headcount: z.number().int().min(1).max(500).optional(),
  payUnit: z.enum(["hour", "week", "month", "year"]).optional(),
  salaryCurrency: z.string().max(8).optional(),
  licenseNote: z.string().max(200).nullable().optional(),
  hiringThisWeek: z.boolean().optional(),
  experienceNone: z.boolean().optional(),
};
