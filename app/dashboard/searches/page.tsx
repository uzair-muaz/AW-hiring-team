"use client";

import { EmptyState, Page, PageHeader, Panel, SkeletonRows, Tag } from "@/components/portal";
import { SHIFT_LABEL } from "@/lib/forms/schemas";
import { formatDate } from "@/lib/format";
import { useSavedSearches } from "@/lib/hooks/queries";
import { Button } from "@radix-ui/themes";
import Link from "next/link";

export default function SavedSearchesPage() {
  const { data, isLoading } = useSavedSearches();
  const searches = data?.searches ?? [];

  return (
    <Page>
      <PageHeader
        title="Job alerts"
        description="Searches you have saved. When a newly published role matches one, a message arrives in your inbox."
        actions={
          <Button asChild variant="outline">
            <Link href="/dashboard/jobs">New alert from a search</Link>
          </Button>
        }
      />
      {isLoading ? (
        <Panel flush>
          <SkeletonRows rows={2} label="Loading job alerts" />
        </Panel>
      ) : searches.length === 0 ? (
        <EmptyState
          title="No job alerts yet"
          description="Search for the kind of role you want, then choose “Save as job alert” under the search."
          action={
            <Button asChild>
              <Link href="/dashboard/jobs">Find jobs</Link>
            </Button>
          }
        />
      ) : (
        <Panel flush>
          <ul className="divide-y divide-dash-border">
            {searches.map((search) => {
              const params = new URLSearchParams();
              if (search.filters.q) params.set("q", search.filters.q);
              if (search.filters.category) params.set("category", search.filters.category);
              if (search.filters.workMode) params.set("workMode", search.filters.workMode);
              if (search.filters.remoteOnly) params.set("remoteOnly", "true");
              if (search.filters.shift) params.set("shift", search.filters.shift);
              if (search.filters.hiringThisWeek) params.set("hiringThisWeek", "true");
              const tags = [
                search.filters.q ? `“${search.filters.q}”` : null,
                search.filters.category ?? null,
                search.filters.shift ? `${SHIFT_LABEL[search.filters.shift] ?? search.filters.shift} shift` : null,
                search.filters.hiringThisWeek ? "Hiring this week" : null,
              ].filter(Boolean) as string[];
              return (
                <li key={search.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-dash-text">{search.name}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {tags.length > 0 ? tags.map((tag) => <Tag key={tag}>{tag}</Tag>) : <Tag>Any role</Tag>}
                      <span className="text-[12.5px] text-dash-muted">Saved {formatDate(search.createdAt)}</span>
                    </div>
                  </div>
                  <Button asChild variant="outline" className="shrink-0">
                    <Link href={`/dashboard/jobs?${params.toString()}`}>See matching roles</Link>
                  </Button>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}
    </Page>
  );
}
