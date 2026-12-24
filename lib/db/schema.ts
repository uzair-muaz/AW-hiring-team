import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  doublePrecision,
  pgEnum,
  uniqueIndex,
  index,
  boolean,
  jsonb,
} from "drizzle-orm/pg-core";
import type { Provisions } from "@/lib/jobs/provisions";

export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);
export const jobStatusEnum = pgEnum("job_status", [
  "draft",
  "published",
  "closed",
  "archived",
]);
export const workModeEnum = pgEnum("work_mode", [
  "remote",
  "hybrid",
  "onsite",
]);
export const employmentTypeEnum = pgEnum("employment_type", [
  "full_time",
  "part_time",
  "contract",
  "internship",
]);
export const applicationStatusEnum = pgEnum("application_status", [
  "submitted",
  "under_review",
  "interview",
  "offered",
  "rejected",
  "withdrawn",
]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  googleSub: text("google_sub").unique(),
  role: userRoleEnum("role").notNull().default("user"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const userProfiles = pgTable("user_profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  displayName: text("display_name"),
  headline: text("headline"),
  city: text("city"),
  region: text("region"),
  country: text("country"),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  skills: text("skills").array().default([]),
  phone: text("phone"),
  neighborhood: text("neighborhood"),
  languages: text("languages").array().notNull().default([]),
  yearsExperience: integer("years_experience"),
  /** A few sentences on the candidate's work history, in their own words. */
  about: text("about"),
  /** Storage key of the profile photo (see lib/storage). Null until one is uploaded. */
  photoKey: text("photo_key"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const userPreferences = pgTable("user_preferences", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  workModes: workModeEnum("work_modes").array().default([]),
  employmentTypes: employmentTypeEnum("employment_types").array().default([]),
  categories: text("categories").array().default([]),
  salaryMin: integer("salary_min"),
  salaryMax: integer("salary_max"),
  openToRelocate: boolean("open_to_relocate").default(false),
  shifts: text("shifts").array().notNull().default([]),
});

export const jobs = pgTable(
  "jobs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    requirements: text("requirements").notNull().default(""),
    companyName: text("company_name").notNull().default("Hiring Agency"),
    category: text("category").notNull().default("General"),
    tags: text("tags").array().notNull().default([]),
    city: text("city"),
    region: text("region"),
    country: text("country").default("US"),
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),
    workMode: workModeEnum("work_mode").notNull().default("onsite"),
    employmentType: employmentTypeEnum("employment_type")
      .notNull()
      .default("full_time"),
    salaryMin: integer("salary_min"),
    salaryMax: integer("salary_max"),
    salaryCurrency: text("salary_currency").default("USD"),
    payUnit: text("pay_unit").notNull().default("year"),
    shift: text("shift"),
    hoursPerWeek: integer("hours_per_week"),
    headcount: integer("headcount").notNull().default(1),
    neighborhood: text("neighborhood"),
    siteName: text("site_name"),
    licenseNote: text("license_note"),
    /** What comes with the job, item by item. An item that is missing here has not been confirmed. */
    provisions: jsonb("provisions").$type<Provisions>().notNull().default({}),
    /** Anything else the employer provides, one per line. */
    benefits: text("benefits").notNull().default(""),
    /** How long the contract runs, in the employer's words, such as "2 years, renewable". */
    contractLength: text("contract_length"),
    hiringThisWeek: boolean("hiring_this_week").notNull().default(false),
    experienceNone: boolean("experience_none").notNull().default(false),
    status: jobStatusEnum("status").notNull().default("draft"),
    applicationDeadline: timestamp("application_deadline", {
      withTimezone: true,
    }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdById: uuid("created_by_id").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("jobs_status_published_at_idx").on(t.status, t.publishedAt),
    index("jobs_category_idx").on(t.category),
  ],
);

export const applications = pgTable(
  "applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: applicationStatusEnum("status").notNull().default("submitted"),
    coverNote: text("cover_note"),
    phone: text("phone"),
    neighborhood: text("neighborhood"),
    shifts: text("shifts").array().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("applications_job_user_uidx").on(t.jobId, t.userId),
    index("applications_user_idx").on(t.userId),
    index("applications_job_idx").on(t.jobId),
  ],
);

export const applicationStatusEvents = pgTable(
  "application_status_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    applicationId: uuid("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    status: applicationStatusEnum("status").notNull(),
    note: text("note"),
    actorId: uuid("actor_id").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("application_status_events_app_idx").on(t.applicationId)],
);

/** The interview of an application at the interview stage. Removed when the application leaves that stage. */
export const interviews = pgTable("interviews", {
  applicationId: uuid("application_id")
    .primaryKey()
    .references(() => applications.id, { onDelete: "cascade" }),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  /** One of INTERVIEW_FORMATS in lib/forms/interview.ts. */
  format: text("format").notNull(),
  /** The link, the number or the address. */
  place: text("place"),
  details: text("details"),
  /** The candidate's answer: one of INTERVIEW_RESPONSES. */
  response: text("response").notNull().default("pending"),
  responseNote: text("response_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const jobQuestions = pgTable(
  "job_questions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    prompt: text("prompt").notNull(),
    required: boolean("required").notNull().default(true),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("job_questions_job_idx").on(t.jobId)],
);

export const applicationAnswers = pgTable("application_answers", {
  id: uuid("id").defaultRandom().primaryKey(),
  applicationId: uuid("application_id")
    .notNull()
    .references(() => applications.id, { onDelete: "cascade" }),
  questionId: uuid("question_id")
    .notNull()
    .references(() => jobQuestions.id, { onDelete: "cascade" }),
  answer: text("answer").notNull(),
});

export const recruiterNotes = pgTable(
  "recruiter_notes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    applicationId: uuid("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    authorId: uuid("author_id").references(() => users.id),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("recruiter_notes_app_idx").on(t.applicationId)],
);

export const savedSearches = pgTable(
  "saved_searches",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    filters: jsonb("filters").$type<{
      q?: string;
      category?: string;
      workMode?: string;
      remoteOnly?: boolean;
      shift?: string;
      hiringThisWeek?: boolean;
    }>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("saved_searches_user_idx").on(t.userId)],
);

export const savedJobs = pgTable(
  "saved_jobs",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("saved_jobs_user_job_uidx").on(t.userId, t.jobId),
    index("saved_jobs_user_idx").on(t.userId),
  ],
);

export const searchEvents = pgTable(
  "search_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    query: text("query").notNull().default(""),
    filters: jsonb("filters").$type<Record<string, unknown>>().default({}),
    resultCount: integer("result_count").default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("search_events_user_created_idx").on(t.userId, t.createdAt)],
);

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    body: text("body").notNull(),
    href: text("href"),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("notifications_user_created_idx").on(t.userId, t.createdAt)],
);

export const jobViews = pgTable(
  "job_views",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    viewedAt: timestamp("viewed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("job_views_user_viewed_idx").on(t.userId, t.viewedAt),
    index("job_views_job_idx").on(t.jobId),
  ],
);

/** A business asking AW-TEAM to recruit for it, sent from the public employers page. */
export const employerEnquiries = pgTable(
  "employer_enquiries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyName: text("company_name").notNull(),
    contactName: text("contact_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    country: text("country"),
    industry: text("industry"),
    roles: text("roles").notNull().default(""),
    headcount: integer("headcount"),
    timeline: text("timeline"),
    message: text("message").notNull().default(""),
    /** One of ENQUIRY_STATUSES in lib/forms/enquiry.ts. */
    status: text("status").notNull().default("new"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("employer_enquiries_created_idx").on(t.createdAt)],
);

/** A false offer made in AW-TEAM's name, reported from the public check-an-offer page. */
export const offerReports = pgTable(
  "offer_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    /** The name, number, address or page the offer came from. */
    source: text("source").notNull(),
    reference: text("reference"),
    askedForMoney: boolean("asked_for_money").notNull().default(false),
    details: text("details").notNull(),
    reporterName: text("reporter_name"),
    reporterContact: text("reporter_contact"),
    /** One of REPORT_STATUSES in lib/forms/offer-report.ts. */
    status: text("status").notNull().default("new"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("offer_reports_created_idx").on(t.createdAt)],
);

export type Job = typeof jobs.$inferSelect;
export type Application = typeof applications.$inferSelect;