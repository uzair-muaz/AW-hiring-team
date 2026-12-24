import type { Metadata } from "next";
import { X } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { JobRows } from "@/components/jobs/JobRows";
import { JobSearch } from "@/components/jobs/JobSearch";
import { JobsUnavailable } from "@/components/jobs/JobsUnavailable";
import { Button, Container } from "@/components/ui";
import { getOpenJobs, type PublicJob } from "@/lib/jobs/public";
import { industries, portal, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Find jobs",
  description: `Search the roles ${site.name} is recruiting for in the United Arab Emirates. Read the full details before you create an account.`,
  alternates: { canonical: "/jobs" },
};

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 80) ?? "";

/** Every word typed has to appear somewhere in what the row shows. */
function matches(job: PublicJob, q: string) {
  const text = `${job.title} ${job.category} ${job.companyName} ${job.location} ${job.summary} ${job.type}`.toLowerCase();
  return q.toLowerCase().split(/\s+/).every((word) => text.includes(word));
}

const ORDERS = [
  { key: "", label: "Newest" },
  { key: "pay", label: "Highest pay" },
  { key: "closing", label: "Closing first" },
] as const;

/** The list arrives newest first. A role without the value being sorted on goes last. */
function inOrder(jobs: PublicJob[], order: string) {
  if (order === "pay") return jobs.toSorted((a, b) => (b.sort.pay ?? -1) - (a.sort.pay ?? -1));
  if (order === "closing") return jobs.toSorted((a, b) => (a.sort.closes ?? Infinity) - (b.sort.closes ?? Infinity));
  return jobs;
}

const choice =
  "inline-flex min-h-11 items-center gap-2 border-b text-[15px] transition-colors duration-200 focus-visible:outline-midnight aria-[current]:border-midnight aria-[current]:font-semibold not-aria-[current]:border-transparent not-aria-[current]:text-midnight/70 hover:text-midnight";

async function Results({ searchParams }: Pick<PageProps<"/jobs">, "searchParams">) {
  const params = await searchParams;
  const all = await getOpenJobs();
  if (!all) return <JobsUnavailable retry="/jobs" />;
  if (all.length === 0) {
    return (
      <div className="border-y border-midnight/20 py-12">
        <h2 className="t-display-md">No roles are open to the public right now.</h2>
        <p className="mt-4 max-w-[52ch] text-midnight/75">Create your profile, so you can apply as soon as a role that suits you is published.</p>
        <Button href={portal.register} variant="dark" className="mt-8">
          Create Your Profile
        </Button>
      </div>
    );
  }

  const cities = [...new Set(all.map((job) => job.city).filter((city) => city !== null))].sort();
  const q = one(params.q);
  const sector = industries.find((industry) => industry.key === one(params.sector));
  const city = cities.find((name) => name === one(params.city)) ?? "";
  const entry = one(params.experience) === "none";
  const order = ORDERS.find((item) => item.key === one(params.order))?.key ?? "";
  const searched = all.filter((job) => (!sector || job.category === sector.title) && (!city || job.city === city) && (!q || matches(job, q)));
  const housing = one(params.housing) === "yes";
  // Each count says how many roles are left once that choice is made on top of the others.
  const entryRoles = searched.filter((job) => job.experienceNone && (!housing || job.housing));
  const housingRoles = searched.filter((job) => job.housing && (!entry || job.experienceNone));
  const found = inOrder(
    searched.filter((job) => (!entry || job.experienceNone) && (!housing || job.housing)),
    order,
  );
  const filtered = Boolean(q || sector || city || entry || housing);

  /** This page's address with some of its choices changed. */
  const address = (change: Partial<Record<"q" | "sector" | "city" | "experience" | "housing" | "order", string>>) => {
    const next = { q, sector: sector?.key ?? "", city, experience: entry ? "none" : "", housing: housing ? "yes" : "", order, ...change };
    const query = new URLSearchParams(Object.entries(next).filter(([, value]) => value)).toString();
    return query ? `${portal.jobs}?${query}` : portal.jobs;
  };

  const active = [
    q && { label: `“${q}”`, without: address({ q: "" }) },
    sector && { label: sector.title, without: address({ sector: "" }) },
    city && { label: city, without: address({ city: "" }) },
    entry && { label: "No experience needed", without: address({ experience: "" }) },
    housing && { label: "Accommodation provided", without: address({ housing: "" }) },
  ].filter((filter) => Boolean(filter)) as Array<{ label: string; without: string }>;

  return (
    <>
      <JobSearch q={q} sector={sector?.key} city={city} cities={cities} keep={{ experience: entry ? "none" : "", housing: housing ? "yes" : "", order }} />

      {active.length > 0 ? (
        <ul aria-label="Your filters" className="mt-5 flex flex-wrap items-center gap-2.5">
          {active.map((filter) => (
            <li key={filter.label}>
              <Link
                href={filter.without}
                scroll={false}
                className="inline-flex min-h-11 items-center gap-2 border border-midnight/30 bg-white px-3.5 text-[14px] transition-colors duration-200 hover:border-midnight"
              >
                <span className="sr-only">Remove the filter </span>
                {filter.label}
                <X aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
              </Link>
            </li>
          ))}
          <li>
            <Link href={portal.jobs} scroll={false} className="link-draw ml-1 inline-flex min-h-11 items-center text-[14px] font-semibold">
              Clear all
            </Link>
          </li>
        </ul>
      ) : null}

      <div className="mt-10 flex flex-col gap-x-10 gap-y-3 border-b border-midnight/20 pb-3 lg:mt-14 lg:flex-row lg:items-center">
        <p role="status" className="text-[17px] font-semibold lg:mr-auto">
          {filtered
            ? found.length === 1
              ? "1 role matches your search"
              : `${found.length} roles match your search`
            : `${found.length} ${found.length === 1 ? "role" : "roles"} open now`}
        </p>
        <div role="group" aria-label="Show only" className="flex flex-wrap gap-x-6">
          {entryRoles.length > 0 && !entry ? (
            <Link href={address({ experience: "none" })} scroll={false} className={choice}>
              No experience needed
              <span className="tabular-nums">({entryRoles.length})</span>
            </Link>
          ) : null}
          {housingRoles.length > 0 && !housing ? (
            <Link href={address({ housing: "yes" })} scroll={false} className={choice}>
              Accommodation provided
              <span className="tabular-nums">({housingRoles.length})</span>
            </Link>
          ) : null}
        </div>
        <div role="group" aria-label="Order" className="flex flex-wrap gap-x-6">
          {ORDERS.map((item) => (
            <Link key={item.key} href={address({ order: item.key })} scroll={false} aria-current={order === item.key || undefined} className={choice}>
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      {found.length > 0 ? (
        <JobRows jobs={found} heading="h2" className="border-t-0" />
      ) : (
        <div className="border-b border-midnight/20 py-12">
          <h2 className="t-display-md">No open role matches that.</h2>
          <p className="mt-4 max-w-[52ch] text-midnight/75">Try fewer words, or look at every industry and location.</p>
        </div>
      )}
    </>
  );
}

function Loading() {
  return (
    <div role="status" aria-label="Loading roles">
      <div className="h-[54px] border border-midnight/20 bg-white" />
      <div className="mt-20 border-t border-midnight/20">
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="border-b border-midnight/20 py-8">
            <div className="h-7 w-64 max-w-full bg-midnight/10" />
            <div className="mt-3 h-4 w-80 max-w-full bg-midnight/10" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Every published role, open to anyone. An account is asked for only when someone applies. */
export default function JobsPage({ searchParams }: PageProps<"/jobs">) {
  return (
    <>
      <section className="bg-midnight">
        <Container className="pb-10 pt-28 lg:pb-16 lg:pt-40">
          <h1 className="t-display-lg max-w-[18ch]">Roles open in the United Arab Emirates.</h1>
          <p className="t-lead mt-5 max-w-[54ch] lg:mt-7 text-stone">Read the full details of any role first. You need an account only when you decide to apply.</p>
        </Container>
      </section>
      <section className="bg-porcelain text-midnight">
        <Container className="py-8 lg:py-16">
          <Suspense fallback={<Loading />}>
            <Results searchParams={searchParams} />
          </Suspense>
          <p className="mt-12 max-w-[62ch] text-[14px] leading-relaxed text-midnight/70">
            Applying does not guarantee an offer or a visa. Employers make the final selection. Someone offered you one of these roles?{" "}
            <Link href={portal.checkOffer} className="font-semibold text-midnight underline decoration-champagne-ink underline-offset-4">
              Check the offer
            </Link>{" "}
            first.
          </p>
        </Container>
      </section>
    </>
  );
}
