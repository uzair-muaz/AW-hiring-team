import Link from "next/link";
import { Button } from "@radix-ui/themes";
import { EmptyState, Page, PageHeader } from "@/components/portal";

/** A portal address that does not exist. Shown inside the shell so the navigation is still there. */
export default function PortalNotFound() {
  return (
    <Page>
      <PageHeader title="Page not found" description="There is nothing at this address in the portal." />
      <EmptyState
        title="This page is not here"
        description="The link may be out of date, or the role may have closed."
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/dashboard/jobs">Browse open roles</Link>
            </Button>
            <Button variant="soft" color="gray" asChild>
              <Link href="/dashboard">Back to the overview</Link>
            </Button>
          </div>
        }
      />
    </Page>
  );
}
