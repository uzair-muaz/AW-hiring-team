"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/fetcher";
import { fetchJobSearch, fetchRecommendations } from "@/lib/api/search";
import { queryKeys } from "@/lib/query-keys";
import type {
  AdminStats,
  ApplicationDetail,
  ApplicationSummary,
  JobDetail,
  JobListItem,
  JobSearchParams,
  UserMe,
} from "@/lib/types/api";

export function useMe() {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: () => apiFetch<UserMe>("/api/auth/me"),
    staleTime: 60_000,
  });
}

export function useJobSearch(params: JobSearchParams, enabled = true) {
  return useQuery({
    queryKey: queryKeys.jobs.search(params),
    queryFn: () => fetchJobSearch(params),
    enabled,
    staleTime: 30_000,
  });
}

export function useRecommendations() {
  return useQuery({
    queryKey: queryKeys.jobs.recommendations(),
    queryFn: () => fetchRecommendations(),
    staleTime: 60_000,
  });
}

export function useJobDetail(slug: string) {
  return useQuery({
    queryKey: queryKeys.jobs.detail(slug),
    queryFn: () => apiFetch<{ job: JobDetail }>(`/api/jobs/${slug}`),
    enabled: !!slug,
  });
}

export function useMyApplications() {
  return useQuery({
    queryKey: queryKeys.applications.mine(),
    queryFn: () =>
      apiFetch<{ applications: ApplicationSummary[] }>("/api/applications"),
  });
}

export function useApplicationDetail(id: string) {
  return useQuery({
    queryKey: queryKeys.applications.detail(id),
    queryFn: () => apiFetch<ApplicationDetail>(`/api/applications/${id}`),
    enabled: !!id,
    refetchInterval: 60_000,
  });
}

export function useSavedJobs() {
  return useQuery({
    queryKey: queryKeys.savedJobs.list(),
    queryFn: () => apiFetch<{ jobs: JobListItem[] }>("/api/saved-jobs"),
  });
}

export function useAdminJobs(status?: string) {
  return useQuery({
    queryKey: queryKeys.jobs.adminList(status),
    queryFn: () =>
      apiFetch<{ jobs: JobDetail[] }>(
        `/api/jobs?admin=true${status ? `&status=${status}` : ""}`,
      ),
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications.list(),
    queryFn: () =>
      apiFetch<{
        unread: number;
        notifications: Array<{
          id: string;
          title: string;
          body: string;
          href: string | null;
          read: boolean;
          createdAt: string;
        }>;
      }>("/api/notifications"),
    refetchInterval: 30_000,
  });
}

export function useAdminStats() {
  return useQuery({
    queryKey: queryKeys.admin.stats(),
    queryFn: () => apiFetch<AdminStats>("/api/admin/stats"),
  });
}

export function useApplyMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      jobId: string;
      coverNote?: string;
      answers?: Array<{ questionId: string; answer: string }>;
    }) =>
      apiFetch<{ applicationId: string }>("/api/applications", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.applications.all });
      qc.invalidateQueries({ queryKey: queryKeys.jobs.all });
      qc.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}

export function useToggleSaveMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { jobId: string; saved: boolean }) => {
      if (input.saved) {
        await apiFetch("/api/saved-jobs", {
          method: "DELETE",
          body: JSON.stringify({ jobId: input.jobId }),
        });
      } else {
        await apiFetch("/api/saved-jobs", {
          method: "POST",
          body: JSON.stringify({ jobId: input.jobId }),
        });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.savedJobs.all });
      qc.invalidateQueries({ queryKey: queryKeys.jobs.all });
    },
  });
}