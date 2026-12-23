import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard-shell";
import { pageTitle } from "@/lib/page-title";
import { Suspense } from "react";

/**
 * The candidate's home. Every other portal page names itself in a layout of its own, so that the
 * browser tab, the history and a bookmark say which page it is.
 */
export const metadata: Metadata = { title: pageTitle("Home") };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}