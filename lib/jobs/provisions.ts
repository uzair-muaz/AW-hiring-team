import { z } from "zod";

/** What can come with a job. Each is provided, not provided, or not confirmed yet; the last is simply absent. */
export const PROVISIONS = [
  { key: "accommodation", label: "Accommodation" },
  { key: "transport", label: "Transport to work" },
  { key: "meals", label: "Meals" },
  { key: "insurance", label: "Medical insurance" },
  { key: "flight", label: "Flight to the UAE" },
  { key: "homeLeave", label: "Flight home on leave" },
] as const;

export type ProvisionKey = (typeof PROVISIONS)[number]["key"];
export type ProvisionState = "yes" | "no" | "unconfirmed";
export type Provisions = Partial<Record<ProvisionKey, "yes" | "no">>;

export const PROVISION_STATES: ProvisionState[] = ["yes", "no", "unconfirmed"];
export const PROVISION_LABEL: Record<ProvisionState, string> = { yes: "Provided", no: "Not provided", unconfirmed: "Not confirmed" };

const state = z.enum(["yes", "no"]).optional();
export const provisionsSchema = z.object({ accommodation: state, transport: state, meals: state, insurance: state, flight: state, homeLeave: state });

/**
 * Every item with its state, for a job's page. Empty for a job written before these fields existed that lists what
 * it provides in words: "Not confirmed" beside those words would contradict them.
 */
export function provisionRows(provisions: Provisions, benefits: string) {
  if (Object.keys(provisions).length === 0 && benefits.trim()) return [];
  return PROVISIONS.map(({ key, label }) => ({ key, label, state: (provisions[key] ?? "unconfirmed") as ProvisionState }));
}
