import type { Metadata } from "next";
import { pageTitle } from "@/lib/page-title";

export const metadata: Metadata = { title: pageTitle("Recruitment overview") };

/** Recruiter pages check the role themselves, with <AdminGate>. See components/admin-gate.tsx. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
