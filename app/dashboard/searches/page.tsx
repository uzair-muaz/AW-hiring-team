"use client";

import { ConfirmDrawer } from "@/components/confirm-drawer";
import { EmptyState, Page, PageHeader, Panel, SkeletonRows, Tag } from "@/components/portal";
import { apiFetch } from "@/lib/api/fetcher";
import { queryKeys } from "@/lib/query-keys";
import { SHIFT_LABEL } from "@/lib/forms/schemas";
import { formatDate } from "@/lib/format";
import { useSavedSearches } from "@/lib/hooks/queries";
import { Button, IconButton } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function SavedSearchesPage() {
  const { data, isLoading } = useSavedSearches();
  const searches = data?.searches ?? [];
  const qc = useQueryClient();
  const [removing, setRemoving] = useState<{ id: string; name: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    if (!removing) return;
    setPending(true);
    setError(null);
    try {
      await apiFetch("/api/saved-searches", { method: "DELETE", body: JSON.stringify({ id: removing.id }) });
      await qc.invalidateQueries({ queryKey: queryKeys.savedSearches.all });
      setRemoving(null);
    } catch (cause) {
      setError(cause instanceof Error && cause.message ? cause.message : "The alert could not be deleted. Try again.");
    } finally {
      setPending(false);
    }
  }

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
                  <div className="flex shrink-0 items-center gap-2">
                    <Button asChild variant="outline">
                      <Link href={`/dashboard/jobs?${params.toString()}`}>See matching roles</Link>
                    </Button>
                    <IconButton
                      variant="ghost"
                      color="gray"
                      className="row-remove"
                      aria-label={`Delete the alert ${search.name}`}
                      title="Delete alert"
                      onClick={() => {
                        setError(null);
                        setRemoving({ id: search.id, name: search.name });
                      }}
                    >
                      <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                    </IconButton>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}
      <ConfirmDrawer
        open={removing !== null}
        title="Delete this job alert?"
        description="You will no longer get a message when a new role matches it. Roles you have saved or applied for are not affected."
        confirmLabel="Delete alert"
        pending={pending}
        error={error}
        onCancel={() => setRemoving(null)}
        onConfirm={remove}
      >
        <p className="text-[14px] font-semibold text-dash-text">{removing?.name}</p>
      </ConfirmDrawer>
    </Page>
  );
}
