import type { InterviewFormat, InterviewResponse } from "@/lib/forms/interview";
import type { ReportStatus } from "@/lib/forms/offer-report";
import type { Provisions } from "@/lib/jobs/provisions";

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
  shift?: string;
  hiringThisWeek?: boolean;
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
  salaryCurrency: string | null;
  payUnit: string;
  shift: string | null;
  hoursPerWeek: number | null;
  headcount: number;
  neighborhood: string | null;
  siteName: string | null;
  licenseNote: string | null;
  hiringThisWeek: boolean;
  experienceNone: boolean;
  publishedAt: string | null;
  score?: number;
  distanceKm?: number | null;
  saved?: boolean;
  applied?: boolean;
};

export type JobDetail = JobListItem & {
  description: string;
  requirements: string;
  provisions: Provisions;
  /** Anything else the employer provides, one per line. */
  benefits: string;
  contractLength: string | null;
  tags: string[];
  country: string | null;
  applicationDeadline: string | null;
  status?: JobStatus;
  applicationId?: string | null;
  /** Published and not past its closing date. Only on a single job's detail. */
  acceptingApplications?: boolean;
};

export type Interview = {
  startsAt: string;
  format: InterviewFormat;
  place: string | null;
  details: string | null;
  response: InterviewResponse;
  responseNote: string | null;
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
    city?: string | null;
  };
  /** Set only at the interview stage, once a recruiter has arranged one. */
  interview: Interview | null;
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
  signIn: "password" | "google" | "both";
  /** Optional features, on only when the server is configured for them. See lib/features.ts. */
  features: { photoUpload: boolean };
  profile: {
    displayName: string | null;
    /** Address of the profile photo, or null. Only the owner and recruiters can load it. */
    photoUrl: string | null;
    headline: string | null;
    about: string | null;
    phone: string | null;
    neighborhood: string | null;
    languages: string[];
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
    shifts: string[];
    salaryMin: number | null;
    salaryMax: number | null;
    openToRelocate: boolean;
  } | null;
};

export type AdminJob = JobDetail & {
  updatedAt: string;
  applicationCount: number;
};

export type AdminStats = {
  publishedJobs: number;
  draftJobs: number;
  applicationsToday: number;
  applicationsWeek: number;
  /** Open positions across published jobs. */
  openPositions: number;
  /** Applications by status, withdrawn ones included. */
  pipeline: Record<ApplicationStatus, number>;
  recentApplications: Array<{
    id: string;
    status: ApplicationStatus;
    createdAt: string;
    applicantName: string | null;
    applicantEmail: string;
    photoUrl: string | null;
    jobTitle: string;
    jobSlug: string;
    companyName: string;
  }>;
  /** Interviews still to come, soonest first. */
  nextInterviews: Array<{
    id: string;
    applicantName: string | null;
    applicantEmail: string;
    jobTitle: string;
    jobSlug: string;
    interview: Interview;
  }>;
};

export type OfferReport = {
  id: string;
  source: string;
  reference: string | null;
  askedForMoney: boolean;
  details: string;
  reporterName: string | null;
  reporterContact: string | null;
  status: ReportStatus;
  createdAt: string;
};

export type EmployerEnquiry = {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string | null;
  country: string | null;
  industry: string | null;
  roles: string;
  headcount: number | null;
  timeline: string | null;
  message: string;
  status: "new" | "contacted" | "closed";
  createdAt: string;
};
