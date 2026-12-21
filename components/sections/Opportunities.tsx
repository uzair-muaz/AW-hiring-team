import { Button, Container, Eyebrow, TextLink } from "@/components/ui";
import { getFeaturedJobs, type FeaturedJob } from "@/lib/jobs/featured";
import { portal, portalFeatures } from "@/lib/site";

/** Up to four real vacancies from the portal, newest first. */
function Vacancies({ jobs }: { jobs: FeaturedJob[] }) {
  return (
    <>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Eyebrow>Opportunities</Eyebrow>
          <h2 className="t-display-lg mt-8">Roles open now.</h2>
        </div>
        <p className="max-w-[42ch] text-stone lg:pb-2">
          The latest roles in the AW portal. To see the full details and apply, sign in or create your profile.
        </p>
      </div>

      <ul className="mt-14 border-t border-line lg:mt-20">
        {jobs.map((job) => (
          <li key={job.slug} className="grid gap-x-8 gap-y-3 border-b border-line py-7 lg:grid-cols-12 lg:items-center lg:py-8">
            <h3 className="t-display-sm lg:col-span-5">{job.title}</h3>
            <dl className="flex flex-wrap gap-x-8 gap-y-2 text-[15px] text-stone lg:col-span-5 lg:grid lg:grid-cols-3 lg:gap-x-6">
              <div>
                <dt className="sr-only">Category</dt>
                <dd>{job.category}</dd>
              </div>
              <div>
                <dt className="sr-only">Location</dt>
                <dd>{job.location || "Location on request"}</dd>
              </div>
              <div>
                <dt className="sr-only">Type</dt>
                <dd>{job.type}</dd>
              </div>
            </dl>
            <div className="lg:col-span-2 lg:justify-self-end">
              <TextLink href={portal.job(job.slug)}>
                View and apply<span className="sr-only">: {job.title}</span>
              </TextLink>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
        <Button href={portal.register}>Create Your Profile</Button>
        <TextLink href={portal.signIn}>Sign in to see every role</TextLink>
      </div>
    </>
  );
}

/** Shown while the portal has no vacancies to feature: what registering gets a candidate, and the way in. */
function Register() {
  return (
    <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <Eyebrow>Opportunities</Eyebrow>
        <h2 className="t-display-lg mt-8 max-w-[14ch]">Be ready when the right role opens.</h2>
        <p className="t-lead mt-8 max-w-[44ch] text-stone">
          Roles are published in the AW candidate portal. Create your profile now, so you can apply as soon as one suits you.
        </p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <Button href={portal.register}>Create Your Profile</Button>
          <TextLink href={portal.signIn}>Sign in</TextLink>
        </div>
      </div>

      <ul className="border-t border-line lg:col-span-5 lg:col-start-8 lg:self-end">
        {portalFeatures.map((feature) => (
          <li key={feature.title} className="border-b border-line py-7">
            <h3 className="t-display-sm">{feature.title}</h3>
            <p className="mt-2.5 max-w-[44ch] text-[15px] leading-relaxed text-stone">{feature.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Job opportunities. When the portal has published vacancies to feature, they are listed here;
 * when it has none, the section is a registration panel instead. It never shows an empty list
 * or a made-up vacancy. See lib/jobs/featured.ts for where the vacancies come from.
 */
export async function Opportunities() {
  const jobs = await getFeaturedJobs();
  return (
    <section id="opportunities" className="bg-graphite py-24 lg:py-36">
      <Container>{jobs.length > 0 ? <Vacancies jobs={jobs} /> : <Register />}</Container>
    </section>
  );
}
