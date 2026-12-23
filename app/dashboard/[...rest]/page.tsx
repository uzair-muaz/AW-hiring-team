import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Page not found" };

// This page only ever answers "not found", so there is no navigation to validate.
export const instant = false;

/** Any portal address without a page of its own: answer with the portal's not-found page, inside the shell. */
export default function PortalCatchAll() {
  notFound();
}
