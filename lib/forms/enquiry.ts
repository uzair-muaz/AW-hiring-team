import { z } from "zod";
import { HEADCOUNT_MAX, PHONE_MESSAGE, isPhone } from "@/lib/forms/rules";
import { industries } from "@/lib/site";

/** Rules for the employer enquiry form, used by the form in the browser and by /api/enquiries. */

export const ENQUIRY_INDUSTRIES = [...industries.map((industry) => industry.title), "More than one, or something else"] as const;
export const ENQUIRY_TIMELINES = ["As soon as possible", "Within a month", "In one to three months", "Later than three months", "Not decided yet"] as const;

export const ENQUIRY_STATUSES = ["new", "contacted", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];
export const ENQUIRY_STATUS_LABEL: Record<EnquiryStatus, string> = { new: "New", contacted: "In conversation", closed: "Closed" };

const optional = (max: number, label: string) => z.string().trim().max(max, `Keep ${label} under ${max.toLocaleString("en")} characters`);

export const enquirySchema = z.object({
  companyName: z.string().trim().min(2, "Enter your company's name").max(160, "Keep the company name under 160 characters"),
  contactName: z.string().trim().min(2, "Enter your name").max(120, "Keep your name under 120 characters"),
  email: z.string().trim().min(1, "Enter your email address").max(254, "That email address is too long").email("Enter a valid email address, like name@company.com"),
  phone: optional(40, "the phone number").refine((value) => value === "" || isPhone(value), PHONE_MESSAGE),
  country: optional(80, "the country"),
  industry: z.string().refine((value) => value === "" || (ENQUIRY_INDUSTRIES as readonly string[]).includes(value), "Choose an industry from the list"),
  roles: z.string().trim().min(2, "Tell us which roles you need to fill").max(500, "Keep the roles under 500 characters"),
  headcount: z
    .string()
    .trim()
    .refine((value) => value === "" || (/^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= HEADCOUNT_MAX * 20), "Enter a whole number, or leave this empty"),
  timeline: z.string().refine((value) => value === "" || (ENQUIRY_TIMELINES as readonly string[]).includes(value), "Choose a time from the list"),
  message: optional(3000, "the message"),
});

export type EnquiryValues = z.infer<typeof enquirySchema>;
