import { emailEnabled } from "@/lib/features";

/** Where Resend takes messages. EMAIL_API_URL replaces it when testing without sending anything. */
const ENDPOINT = process.env.EMAIL_API_URL || "https://api.resend.com/emails";

/** Sends one plain-text email through Resend. Throws if it is not accepted. */
export async function sendEmail({ to, subject, text }: { to: string; subject: string; text: string }) {
  if (!emailEnabled()) throw new Error("Email is not configured");
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`The email service answered ${response.status}`);
}
