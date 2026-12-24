import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Check, CircleHelp, Minus } from "lucide-react";
import { JobBadge, JobRows } from "@/components/jobs/JobRows";
import { JobsUnavailable } from "@/components/jobs/JobsUnavailable";
import { SafetyNotes } from "@/components/jobs/SafetyNotes";
import { ShareJob } from "@/components/jobs/ShareJob";
import { Button, Container, TextLink } from "@/components/ui";
import { getSession } from "@/lib/auth/session";
import { PROVISION_LABEL, type ProvisionState } from "@/lib/jobs/provisions";
import { getOpenJobs, getPublicJob, type PublicJobDetail } from "@/lib/jobs/public";
import { indexing, portal, site } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/jobs/[slug]">): Promise<Metadata> {
  const job = await getPublicJob((await params).slug);
  if (!job) return { title: "Role not found" };
  if (job === "failed") return { title: "Role unavailable", robots: { index: false } };
  const title = `${job.title}, ${job.location}`;
  return {
    title,
    description: job.summary,
    alternates: { canonical: `/jobs/${job.slug}` },
    openGraph: { type: "website", siteName: site.name, title, description: job.summary },
    // A closed role keeps its page for people with the link, but search engines should drop it.
    ...(job.accepting ? {} : { robots: { index: false, follow: true } }),
  };
}

const SCHEMA_TYPE: Record<string, string> = { full_time: "FULL_TIME", part_time: "PART_TIME", contract: "CONTRACTOR", internship: "INTERN" };

/** What search engines read to list the vacancy. Written only once the site may be indexed. */
function structuredData(job: PublicJobDetail) {
  const { data } = job;
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: [...job.description, ...job.requirements, ...job.provisions.filter((item) => item.state === "yes").map((item) => `${item.label} provided.`), ...job.benefits].map((text) => `<p>${text.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>`).join(""),
    datePosted: data.publishedAt,
    ...(data.deadline ? { validThrough: data.deadline } : {}),
    employmentType: SCHEMA_TYPE[data.employmentType],
    hiringOrganization: { "@type": "Organization", name: job.companyName },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.city ?? undefined, addressCountry: data.country } },
    ...(data.salaryMin != null || data.salaryMax != null
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: data.currency ?? "AED",
            value: { "@type": "QuantitativeValue", minValue: data.salaryMin ?? undefined, maxValue: data.salaryMax ?? undefined, unitText: data.payUnit.toUpperCase() },
          },
        }
      : {}),
  };
}

/** The way to apply. Someone signed in goes straight to the role in the portal; anyone else registers and comes back to it. */
async function Apply({ job, on }: { job: PublicJobDetail; on: "dark" | "light" }) {
  const session = await getSession();
  const role = portal.job(job.slug);
  if (session) {
    return (
      <Button href={role} variant={on === "dark" ? "primary" : "dark"} className="w-full sm:w-auto">
        Apply for this role
      </Button>
    );
  }
  const next = encodeURIComponent(role);
  return (
    <div className="flex flex-col gap-x-8 gap-y-3 sm:flex-row sm:items-center">
      <Button href={`${portal.register}?next=${next}`} variant={on === "dark" ? "primary" : "dark"} className="w-full sm:w-auto">
        Apply now
      </Button>
      <TextLink href={`${portal.signIn}?next=${next}`} on={on} className="self-center">
        Sign in to apply
      </TextLink>
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 max-w-[66ch] space-y-2.5">
      {items.map((item) => (
        <li key={item} className="relative pl-6 before:absolute before:left-0 before:top-[0.8em] before:h-px before:w-2.5 before:bg-champagne-ink">
          {item}
        </li>
      ))}
    </ul>
  );
}

const STATE_ICON: Record<ProvisionState, React.ReactNode> = {
  yes: <Check aria-hidden="true" className="size-4 text-dash-success" strokeWidth={2.25} />,
  no: <Minus aria-hidden="true" className="size-4" strokeWidth={2} />,
  unconfirmed: <CircleHelp aria-hidden="true" className="size-4 text-midnight/55" strokeWidth={1.75} />,
};

/** What comes with the job: each item with its state in words, and the things the employer pays for on every role. */
function Package({ job }: { job: PublicJobDetail }) {
  if (job.provisions.length === 0 && job.benefits.length === 0) return null;
  return (
    <div>
      <h2 className="t-display-md">What comes with the job.</h2>
      {job.provisions.length > 0 ? (
        <dl className="mt-6 grid max-w-[66ch] gap-x-10 border-t border-midnight/20 sm:grid-cols-2">
          {job.provisions.map(({ key, label, state }) => (
            <div key={key} className="flex items-center justify-between gap-4 border-b border-midnight/20 py-3.5 text-[15.5px]">
              <dt>{label}</dt>
              <dd className={state === "unconfirmed" ? "flex items-center gap-2 text-midnight/70" : "flex items-center gap-2 font-semibold"}>
                {STATE_ICON[state]}
                {PROVISION_LABEL[state]}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {job.benefits.length > 0 ? <BulletList items={job.benefits} /> : null}
      <p className="mt-5 max-w-[60ch] text-[15px] leading-relaxed text-midnight/70">
        On every role, the employer also arranges and pays for the work permit, the visa and the medical test. You never pay for them.
      </p>
    </div>
  );
}

async function More({ job }: { job: PublicJobDetail }) {
  const others = ((await getOpenJobs()) ?? []).filter((other) => other.slug !== job.slug);
  const similar = [...others.filter((other) => other.category === job.category), ...others.filter((other) => other.category !== job.category)].slice(0, 3);
  if (similar.length === 0) return null;
  return (
    <section className="mt-20 lg:mt-28">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h2 className="t-display-md">Other open roles.</h2>
        <TextLink href={portal.jobs} on="light">
          View all jobs
        </TextLink>
      </div>
      <JobRows jobs={similar} />
    </section>
  );
}

async function Role({ params }: Pick<PageProps<"/jobs/[slug]">, "params">) {
  const { slug } = await params;
  const job = await getPublicJob(slug);
  if (!job) notFound();
  if (job === "failed") {
    return (
      <>
        <div className="h-32 bg-midnight lg:h-40" />
        <section className="bg-porcelain text-midnight">
          <Container className="py-20 lg:py-32">
            <JobsUnavailable what="This role" retry={`/jobs/${slug}`} />
          </Container>
        </section>
      </>
    );
  }

  const facts = [
    ["Reference", job.reference],
    ["Pay", job.pay],
    ["Location", [job.area, job.location].filter(Boolean).join(", ")],
    ["Workplace", job.workplace],
    ["Contract", job.type],
    ["Contract length", job.contractLength],
    ["Hours", job.hours ? `${job.hours} a week` : null],
    ["Shift", job.shift],
    ["Positions", String(job.positions)],
    ["Licence or certificate", job.licence],
    ["Apply by", job.closes],
    ["Posted", job.posted],
    ["Last updated", job.updated],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));

  const apply = (on: "dark" | "light") =>
    job.accepting ? (
      <Suspense fallback={<div className="h-[54px]" />}>
        <Apply job={job} on={on} />
      </Suspense>
    ) : null;

  return (
    <>
      {indexing && job.accepting ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(job)).replace(/</g, "\\u003c") }} />
      ) : null}
      <section className="bg-midnight">
        <Container className="pb-14 pt-32 lg:pb-20 lg:pt-40">
          <Link href={portal.jobs} className="link-draw inline-flex min-h-11 items-center gap-2 text-[13.5px] font-medium text-porcelain/80 transition-colors hover:text-porcelain">
            <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.5} />
            All jobs
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <p className="t-label text-champagne">{job.category}</p>
            {job.accepting && job.badge ? <JobBadge badge={job.badge} /> : null}
          </div>
          <div className="mt-6 grid gap-x-16 gap-y-7 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h1 className="t-display-lg max-w-[20ch]">{job.title}</h1>
              <p className="t-lead mt-5 text-stone lg:mt-6">
                {job.companyName} · {job.location}
              </p>
            </div>
            <div className="border-l border-champagne pl-5 lg:col-span-5 xl:col-span-4 xl:col-start-9">
              <p className="font-display text-[1.75rem] font-medium lining-nums leading-tight lg:text-[clamp(1.5rem,2.1vw,2rem)]">{job.pay ?? "Pay not confirmed yet"}</p>
              <p className="mt-1.5 text-[15px] text-stone">{[job.type, job.hours ? `${job.hours} hours a week` : null].filter(Boolean).join(", ")}</p>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-x-8 gap-y-6 lg:flex-row lg:items-center lg:justify-between">
            {job.accepting ? (
              <>
                {apply("dark")}
                <ShareJob title={`${job.title}, ${job.location}`} />
              </>
            ) : (
              <p role="status" className="max-w-[52ch] border-l-2 border-champagne bg-charcoal px-5 py-4">
                This role is closed and no longer takes applications.
              </p>
            )}
          </div>
        </Container>
      </section>

      <section className="bg-porcelain text-midnight">
        <Container className="py-14 lg:py-24">
          <div className="grid gap-x-16 gap-y-14 lg:grid-cols-12">
            <div className="flex flex-col gap-14 lg:col-span-7">
              <div>
                <h2 className="t-display-md">What the work is.</h2>
                {job.description.map((paragraph) => (
                  <p key={paragraph} className="mt-5 max-w-[66ch] whitespace-pre-line text-[17px] leading-[1.7] text-midnight/85">
                    {paragraph}
                  </p>
                ))}
              </div>
              {job.requirements.length > 0 ? (
                <div>
                  <h2 className="t-display-md">What the employer asks for.</h2>
                  <BulletList items={job.requirements} />
                </div>
              ) : null}
              <Package job={job} />
            </div>

            <aside className="flex flex-col gap-8 lg:col-span-5 xl:col-span-4 xl:col-start-9">
              <dl className="border-t border-midnight/20">
                {facts.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[9.5rem_1fr] gap-4 border-b border-midnight/20 py-3.5 text-[15px] leading-relaxed">
                    <dt className="text-midnight/70">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-[14px] leading-relaxed text-midnight/70">
                We show what the employer has confirmed. If something is not confirmed or not listed here, ask before you accept an offer. Anyone can{" "}
                <Link href={portal.checkOffer} className="font-semibold text-midnight underline decoration-champagne-ink underline-offset-4">
                  look up the reference
                </Link>
                .
              </p>
              <SafetyNotes />
            </aside>
          </div>

          {job.accepting ? (
            <div className="mt-16 flex flex-col gap-8 border-t border-midnight/20 pt-10 lg:flex-row lg:items-center lg:justify-between">
              <p className="max-w-[52ch] text-[15px] leading-relaxed text-midnight/75">
                Applying is free. Our recruiters read every application and put forward the people who fit. The employer makes the selection, and applying does not guarantee an offer or a visa.
              </p>
              {apply("light")}
            </div>
          ) : null}
          <More job={job} />
        </Container>
      </section>
    </>
  );
}

function Loading() {
  return (
    <div role="status" aria-label="Loading role">
      <div className="bg-midnight">
        <Container className="pb-14 pt-32 lg:pb-20 lg:pt-40">
          <div className="mt-20 h-12 w-[28rem] max-w-full bg-porcelain/10 lg:h-16" />
          <div className="mt-6 h-5 w-64 bg-porcelain/10" />
          <div className="mt-10 h-[54px]" />
        </Container>
      </div>
      <div className="min-h-[70vh] bg-porcelain" />
    </div>
  );
}

/** One role in full, open to anyone with the link. */
export default function JobPage({ params }: PageProps<"/jobs/[slug]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Role params={params} />
    </Suspense>
  );
}
