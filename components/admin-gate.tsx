"use client";

import { InlineLink, Notice, Page, PageHeaderSkeleton, Panel, SkeletonRows } from "@/components/portal";
import { useMe } from "@/lib/hooks/queries";

/**
 * Shows a recruiter page to recruiters only. It sits inside each page, not in the layout: a layout
 * that holds back its children hides the page from Next.js's navigation checks. The API routes
 * enforce the role on their own; this only decides what is drawn.
 */
export function AdminGate({
  children,
  fallback,
}: {
  children: React.ReactNode;
  /** What to draw while the role is being checked: the page's own loading state, so the frame does not change twice. */
  fallback?: React.ReactNode;
}) {
  const { data: me, isLoading } = useMe();

  if (isLoading) {
    return (
      fallback ?? (
        <Page>
          <PageHeaderSkeleton label="Recruitment" />
          <Panel flush>
            <SkeletonRows rows={4} label="Checking access" />
          </Panel>
        </Page>
      )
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
