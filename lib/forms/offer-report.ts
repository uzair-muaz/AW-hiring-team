import { z } from "zod";

/** Rules for reporting a false offer, used by the form in the browser and by /api/offers/report. */

export const REPORT_STATUSES = ["new", "checking", "closed"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];
export const REPORT_STATUS_LABEL: Record<ReportStatus, string> = { new: "New", checking: "Being checked", closed: "Closed" };

const optional = (max: number, label: string) => z.string().trim().max(max, `Keep ${label} under ${max} characters`);

export const offerReportSchema = z.object({
  source: z.string().trim().min(3, "Tell us who made the offer: a name, a number or a page").max(300, "Keep this under 300 characters"),
  details: z.string().trim().min(10, "Tell us what happened, in a sentence or two").max(3000, "Keep this under 3,000 characters"),
  askedForMoney: z.boolean(),
  reference: optional(40, "the reference"),
  reporterName: optional(120, "your name"),
  reporterContact: optional(200, "your contact details"),
});

export type OfferReportValues = z.infer<typeof offerReportSchema>;
