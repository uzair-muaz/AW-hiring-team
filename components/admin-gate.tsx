"use client";

import { InlineLink, Notice, Page, Panel, SkeletonRows } from "@/components/portal";
import { useMe } from "@/lib/hooks/queries";

/**
 * Shows a recruiter page to recruiters only. It sits inside each page, not in the layout: a layout
 * that holds back its children hides the page from Next.js's navigation checks. The API routes
 * enforce the role on their own; this only decides what is drawn.
 */
export function AdminGate({ children }: { children: React.ReactNode }) {
  const { data: me, isLoading } = useMe();

  if (isLoading) {
    return (
      <Page>
        <Panel flush>
          <SkeletonRows rows={4} label="Checking access" />
        </Panel>
      </Page>
    );
  }
  if (me?.role !== "admin") {
    return (
      <Page narrow>
        <Notice tone="danger">
          This area is for the recruitment team. <InlineLink href="/dashboard">Go to your home page</InlineLink>
        </Notice>
      </Page>
    );
  }
  return children;
}
