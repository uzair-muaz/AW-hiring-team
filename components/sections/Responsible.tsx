import { Container, Eyebrow, TextLink } from "@/components/ui";
import { contact, offerChecks, principles, site } from "@/lib/site";

/** AW-TEAM's commitments and how to check an offer. No legal or licensing claims. */
export function Responsible() {
  return (
    <section id="responsible" className="bg-porcelain py-24 text-midnight lg:py-36">
      <Container>
        <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <Eyebrow on="light">Responsible recruitment</Eyebrow>
              <h2 className="t-display-lg mt-8 max-w-[13ch]">A responsible way to recruit across borders.</h2>
              <p className="mt-8 max-w-[44ch] text-midnight/75">
                Moving to another country for work is a serious decision. This is what {site.name} commits to, for every candidate and
                every employer.
              </p>
            </div>
          </div>

          <ul className="border-t border-midnight/20 lg:col-span-6 lg:col-start-7">
            {principles.map((principle) => (
              <li key={principle.title} className="grid gap-x-8 gap-y-2 border-b border-midnight/20 py-8 sm:grid-cols-[13rem_1fr]">
                <h3 className="t-display-sm">{principle.title}</h3>
                <p className="max-w-[46ch] text-[15px] leading-relaxed text-midnight/75 sm:pt-1.5">{principle.description}</p>
              </li>
            ))}
          </ul>
        </div>

        <div id="check-an-offer" className="mt-20 bg-midnight px-6 py-12 text-porcelain sm:px-10 lg:mt-28 lg:px-14 lg:py-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="t-display-md max-w-[18ch]">How to check that an offer is real.</h2>
            <TextLink href={`mailto:${contact.email}?subject=Suspicious%20job%20offer`}>Report a suspicious offer</TextLink>
          </div>
          <ul className="mt-10 grid gap-x-10 gap-y-8 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {offerChecks.map((check) => (
              <li key={check.title}>
                <h3 className="text-[16px] font-semibold">{check.title}</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-stone">{check.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
