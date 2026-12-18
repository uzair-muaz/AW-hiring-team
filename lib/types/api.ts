export type UserRole = "user" | "admin";

export type JobStatus = "draft" | "published" | "closed" | "archived";
export type WorkMode = "remote" | "hybrid" | "onsite";
export type EmploymentType =
  | "full_time"
  | "part_time"
  | "contract"
  | "internship";

export type ApplicationStatus =
  | "submitted"
  | "under_review"
  | "interview"
  | "offered"
  | "rejected"
  | "withdrawn";

export type JobSearchParams = {
  q?: string;
  category?: string;
  workMode?: WorkMode;
  employmentType?: EmploymentType;
  remoteOnly?: boolean;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  limit?: number;
  offset?: number;
};

export type JobListItem = {
  id: string;
  slug: string;
  title: string;
  companyName: string;
  category: string;
  city: string | null;
  region: string | null;
  workMode: WorkMode;
  employmentType: EmploymentType;
  salaryMin: number | null;
  salaryMax: number | null;
  publishedAt: string | null;
  score?: number;
  distanceKm?: number | null;
  saved?: boolean;
  applied?: boolean;
};

export type JobDetail = JobListItem & {
  description: string;
  requirements: string;
  tags: string[];
  country: string | null;
  applicationDeadline: string | null;
  status?: JobStatus;
  applicationId?: string | null;
};

export type ApplicationSummary = {
  id: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
  job: {
    id: string;
    slug: string;
    title: string;
    companyName: string;
  };
};

export type ApplicationDetail = ApplicationSummary & {
  coverNote: string | null;
  timeline: Array<{
    id: string;
    status: ApplicationStatus;
    note: string | null;
    createdAt: string;
  }>;
};

export type UserMe = {
  id: string;
  email: string;
  role: UserRole;
  profile: {
    displayName: string | null;
    headline: string | null;
    city: string | null;
    region: string | null;
    country: string | null;
    lat: number | null;
    lng: number | null;
    skills: string[];
    yearsExperience: number | null;
  } | null;
  preferences: {
    workModes: WorkMode[];
    employmentTypes: EmploymentType[];
    categories: string[];
    salaryMin: number | null;
    salaryMax: number | null;
    openToRelocate: boolean;
  } | null;
};

export type AdminStats = {
  publishedJobs: number;
  draftJobs: number;
  applicationsToday: number;
  applicationsWeek: number;
};