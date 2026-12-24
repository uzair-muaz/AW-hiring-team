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
  AdminJob,
  AdminStats,
  ApplicationDetail,
  ApplicationSummary,
  EmployerEnquiry,
  Interview,
  JobDetail,
  JobListItem,
  JobSearchParams,
  OfferReport,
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

export type JobQuestion = { id: string; prompt: string; required: boolean };

/** A job's screening questions, in the order they are asked. */
export function useJobQuestions(slug: string | undefined) {
  return useQuery({
    queryKey: queryKeys.jobs.questions(slug ?? ""),
    queryFn: async () => (await apiFetch<{ questions: JobQuestion[] }>(`/api/jobs/${slug}/questions`)).questions,
    enabled: Boolean(slug),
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
      apiFetch<{ jobs: AdminJob[] }>(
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

export function useEnquiries() {
  return useQuery({
    queryKey: queryKeys.admin.enquiries(),
    queryFn: () => apiFetch<{ enquiries: EmployerEnquiry[] }>("/api/admin/enquiries"),
    refetchInterval: 60_000,
  });
}

export function useEnquiryStatusMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: Pick<EmployerEnquiry, "id" | "status">) =>
      apiFetch<{ enquiry: EmployerEnquiry }>(`/api/admin/enquiries/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.enquiries() }),
  });
}

export function useOfferReports() {
  return useQuery({
    queryKey: queryKeys.admin.reports(),
    queryFn: () => apiFetch<{ reports: OfferReport[] }>("/api/admin/offer-reports"),
    refetchInterval: 60_000,
  });
}

export function useReportStatusMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: Pick<OfferReport, "id" | "status">) =>
      apiFetch<{ report: OfferReport }>(`/api/admin/offer-reports/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.reports() }),
  });
}

export function useApplyMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      jobId: string;
      coverNote?: string;
      phone: string;
      neighborhood: string;
      shifts: string[];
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

export type SavedSearch = {
  id: string;
  name: string;
  filters: {
    q?: string;
    category?: string;
    workMode?: string;
    remoteOnly?: boolean;
    shift?: string;
    hiringThisWeek?: boolean;
  };
  createdAt: string;
};

export function useSavedSearches() {
  return useQuery({
    queryKey: queryKeys.savedSearches.list(),
    queryFn: () => apiFetch<{ searches: SavedSearch[] }>("/api/saved-searches"),
  });
}

/** One application as a recruiter sees it: the candidate, their answers and where it stands. */
export type AdminApplication = {
  id: string;
  status: ApplicationSummary["status"];
  createdAt: string;
  updatedAt: string;
  coverNote: string | null;
  phone: string | null;
  neighborhood: string | null;
  shifts: string[];
  applicantId: string;
  applicantEmail: string;
  applicantName: string | null;
  photoUrl: string | null;
  headline: string | null;
  about: string | null;
  city: string | null;
  country: string | null;
  languages: string[];
  skills: string[];
  yearsExperience: number | null;
  jobTitle: string;
  answers: Array<{ prompt: string; answer: string }>;
  interview: Interview | null;
};

export function useAdminApplications(jobId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.admin.applications(jobId ?? ""),
    queryFn: () => apiFetch<{ applications: AdminApplication[] }>(`/api/admin/applications?jobId=${jobId}`),
    enabled: !!jobId,
  });
}

export type RecruiterNote = { id: string; body: string; createdAt: string; authorEmail: string | null };

export function useRecruiterNotes(applicationId: string | undefined) {
  return useQuery({
    queryKey: [...queryKeys.admin.all, "notes", applicationId ?? ""] as const,
    queryFn: () => apiFetch<{ notes: RecruiterNote[] }>(`/api/applications/${applicationId}/notes`),
    enabled: !!applicationId,
  });
}
