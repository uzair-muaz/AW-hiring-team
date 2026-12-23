"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@radix-ui/themes";
import { EmptyState, Page, PageHeader } from "@/components/portal";

/** An unexpected error on a portal page. The sidebar stays, so the rest of the portal is one click away. */
export default function PortalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Page>
      <PageHeader title="Something went wrong" description="This page could not be shown. Nothing in your account has changed." />
      <EmptyState
        title="We could not load this page"
        description="Try again. If it keeps happening, go back to the overview and come back to this page later."
        action={
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => retry()}>Try again</Button>
            <Button variant="soft" color="gray" asChild>
              <Link href="/dashboard">Back to the overview</Link>
            </Button>
          </div>
        }
      />
    </Page>
  );
}
