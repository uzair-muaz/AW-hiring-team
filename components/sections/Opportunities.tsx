import { JobRows } from "@/components/jobs/JobRows";
import { JobSearch } from "@/components/jobs/JobSearch";
import { Button, Container, Eyebrow, TextLink } from "@/components/ui";
import { getOpenJobs, type PublicJob } from "@/lib/jobs/public";
import { portal, portalFeatures } from "@/lib/site";

const SHOWN = 5;

/** The search, then the newest open roles. */
function Vacancies({ jobs }: { jobs: PublicJob[] }) {
  const cities = [...new Set(jobs.map((job) => job.city).filter((city) => city !== null))].sort();
  return (
    <>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Eyebrow on="light">Find jobs</Eyebrow>
          <h2 className="t-display-lg mt-8">Roles open now.</h2>
        </div>
        <p className="max-w-[42ch] text-midnight/75 lg:pb-2">Read any role in full without an account. You register only when you decide to apply.</p>
      </div>
      <div className="mt-12 lg:mt-16">
        <JobSearch cities={cities} />
      </div>
      <div className="mt-12">
        <JobRows jobs={jobs.slice(0, SHOWN)} />
      </div>
      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
        <Button href={portal.jobs} variant="dark">
          {jobs.length > SHOWN ? `View All ${jobs.length} Jobs` : "View All Jobs"}
        </Button>
        <TextLink href={portal.register} on="light">
          Create your profile
        </TextLink>
      </div>
    </>
  );
}

/** Shown while there are no vacancies to feature: what registering gets a candidate, and the way in. */
function Register() {
  return (
    <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <Eyebrow on="light">Find jobs</Eyebrow>
        <h2 className="t-display-lg mt-8 max-w-[14ch]">Be ready when the right role opens.</h2>
        <p className="t-lead mt-8 max-w-[44ch] text-midnight/75">Create your profile now, so you can apply as soon as a role suits you.</p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <Button href={portal.register} variant="dark">
            Create Your Profile
          </Button>
          <TextLink href={portal.signIn} on="light">
            Sign in
          </TextLink>
        </div>
      </div>

      <ul className="border-t border-midnight/20 lg:col-span-5 lg:col-start-8 lg:self-end">
        {portalFeatures.map((feature) => (
          <li key={feature.title} className="border-b border-midnight/20 py-7">
            <h3 className="t-display-sm">{feature.title}</h3>
            <p className="mt-2.5 max-w-[44ch] text-[15px] leading-relaxed text-midnight/75">{feature.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Search and the newest roles, or a registration panel when there are no published jobs (lib/jobs/public.ts). */
export async function Opportunities() {
  const jobs = await getOpenJobs();
  return (
    <section id="opportunities" className="bg-porcelain py-24 text-midnight lg:py-36">
      <Container>{jobs?.length ? <Vacancies jobs={jobs} /> : <Register />}</Container>
    </section>
  );
}
