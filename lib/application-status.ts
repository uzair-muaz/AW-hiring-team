import type { ApplicationStatus } from "@/lib/types/api";

export const APPLICATION_STATUS_LABEL: Record<ApplicationStatus, string> = {
  submitted: "Submitted",
  under_review: "Under review",
  interview: "Interview",
  offered: "Offered",
  rejected: "Not selected",
  withdrawn: "Withdrawn",
};

export const APPLICATION_STATUS_ORDER: ApplicationStatus[] = [
  "submitted",
  "under_review",
  "interview",
  "offered",
  "rejected",
  "withdrawn",
];