import type { Metadata } from "next";
import { Suspense } from "react";
import { JobRows } from "@/components/jobs/JobRows";
import { JobSearch } from "@/components/jobs/JobSearch";
import { Button, Container, Eyebrow, TextLink } from "@/components/ui";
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

async function Results({ searchParams }: Pick<PageProps<"/jobs">, "searchParams">) {
  const params = await searchParams;
  const all = await getOpenJobs();
  if (!all) {
    return (
      <p role="status" className="border-y border-midnight/20 py-10 text-[17px]">
        The roles could not be loaded just now. Try again in a minute.
      </p>
    );
  }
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
  const found = all.filter((job) => (!sector || job.category === sector.title) && (!city || job.city === city) && (!q || matches(job, q)));
  const filtered = Boolean(q || sector || city);

  return (
    <>
      <JobSearch q={q} sector={sector?.key} city={city} cities={cities} />
      <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 lg:mt-14">
        <p role="status" className="text-[15px] font-semibold">
          {filtered
            ? found.length === 1
              ? "1 role matches your search"
              : `${found.length} roles match your search`
            : `${found.length} ${found.length === 1 ? "role" : "roles"} open now`}
        </p>
        {filtered ? (
          <TextLink href={portal.jobs} on="light">
            Clear search
          </TextLink>
        ) : null}
      </div>
      <div className="mt-4">
        {found.length > 0 ? (
          <JobRows jobs={found} heading="h2" />
        ) : (
          <div className="border-y border-midnight/20 py-12">
            <h2 className="t-display-md">No open role matches that.</h2>
            <p className="mt-4 max-w-[52ch] text-midnight/75">Try fewer words, or look at every industry and location.</p>
          </div>
        )}
      </div>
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
        <Container className="pb-14 pt-36 lg:pb-20 lg:pt-44">
          <Eyebrow>Find jobs</Eyebrow>
          <h1 className="t-display-lg mt-8 max-w-[18ch]">Roles open in the United Arab Emirates.</h1>
          <p className="t-lead mt-7 max-w-[54ch] text-stone">Read the full details of any role first. You need an account only when you decide to apply.</p>
        </Container>
      </section>
      <section className="bg-porcelain text-midnight">
        <Container className="py-12 lg:py-20">
          <Suspense fallback={<Loading />}>
            <Results searchParams={searchParams} />
          </Suspense>
          <p className="mt-12 max-w-[62ch] text-[14px] leading-relaxed text-midnight/70">
            Applying does not guarantee an offer or a visa. Employers make the final selection.
          </p>
        </Container>
      </section>
    </>
  );
}
