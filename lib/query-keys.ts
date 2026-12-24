import type { JobSearchParams } from "@/lib/types/api";

/**
 * Central TanStack Query key factory. Every server fetch should use these keys.
 */
export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
  },
  jobs: {
    all: ["jobs"] as const,
    search: (params: JobSearchParams) =>
      [...queryKeys.jobs.all, "search", params] as const,
    recommendations: () =>
      [...queryKeys.jobs.all, "recommendations"] as const,
    detail: (slug: string) => [...queryKeys.jobs.all, "detail", slug] as const,
    questions: (slug: string) => [...queryKeys.jobs.all, "questions", slug] as const,
    similar: (slug: string) => [...queryKeys.jobs.all, "similar", slug] as const,
    adminList: (status?: string) =>
      [...queryKeys.jobs.all, "admin", status ?? "all"] as const,
  },
  applications: {
    all: ["applications"] as const,
    mine: () => [...queryKeys.applications.all, "mine"] as const,
    detail: (id: string) =>
      [...queryKeys.applications.all, "detail", id] as const,
    forJob: (jobId: string) =>
      [...queryKeys.applications.all, "job", jobId] as const,
  },
  profile: {
    all: ["profile"] as const,
    current: () => [...queryKeys.profile.all, "current"] as const,
  },
  savedJobs: {
    all: ["savedJobs"] as const,
    list: () => [...queryKeys.savedJobs.all, "list"] as const,
  },
  admin: {
    all: ["admin"] as const,
    stats: () => [...queryKeys.admin.all, "stats"] as const,
    enquiries: () => [...queryKeys.admin.all, "enquiries"] as const,
    reports: () => [...queryKeys.admin.all, "offer-reports"] as const,
    applications: (jobId: string) =>
      [...queryKeys.admin.all, "applications", jobId] as const,
  },
  savedSearches: {
    all: ["savedSearches"] as const,
    list: () => [...queryKeys.savedSearches.all, "list"] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    list: () => [...queryKeys.notifications.all, "list"] as const,
  },
} as const;