"use client";

import { apiFetch } from "@/lib/api/fetcher";
import { queryKeys } from "@/lib/query-keys";
import { Button, Card, Flex, Heading, Text } from "@radix-ui/themes";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

type SavedSearch = {
  id: string;
  name: string;
  filters: {
    q?: string;
    category?: string;
    workMode?: string;
    remoteOnly?: boolean;
  };
  createdAt: string;
};

export default function SavedSearchesPage() {
  const { data, isLoading } = useQuery({
    queryKey: queryKeys.savedSearches.list(),
    queryFn: () => apiFetch<{ searches: SavedSearch[] }>("/api/saved-searches"),
  });

  return (
    <Flex direction="column" gap="4">
      <Heading size="6">Saved searches</Heading>
      <Text size="2" color="gray">
        When a published job matches one of these, it shows up in Inbox.
      </Text>
      {isLoading ? <Text color="gray">Loading…</Text> : null}
      {(data?.searches ?? []).map((search) => {
        const params = new URLSearchParams();
        if (search.filters.q) params.set("q", search.filters.q);
        if (search.filters.category) params.set("category", search.filters.category);
        if (search.filters.workMode) params.set("workMode", search.filters.workMode);
        if (search.filters.remoteOnly) params.set("remoteOnly", "true");
        return (
          <Card key={search.id}>
            <Flex justify="between" align="center" wrap="wrap" gap="3">
              <Flex direction="column" gap="1">
                <Text weight="medium">{search.name}</Text>
                <Text size="1" color="gray">
                  {[search.filters.q, search.filters.category, search.filters.workMode]
                    .filter(Boolean)
                    .join(" · ") || "Any job"}
                </Text>
              </Flex>
              <Button asChild>
                <Link href={`/dashboard/jobs?${params.toString()}`}>Run</Link>
              </Button>
            </Flex>
          </Card>
        );
      })}
      {!isLoading && data?.searches.length === 0 ? (
        <Text color="gray">Save a search from the jobs page.</Text>
      ) : null}
    </Flex>
  );
}