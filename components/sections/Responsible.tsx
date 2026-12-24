import { Button, Container, TextLink } from "@/components/ui";
import { offerChecks, portal, principles } from "@/lib/site";

/** AW-TEAM's commitments, set as a charter, and how to check an offer. No legal or licensing claims. */
export function Responsible() {
  return (
    <section id="responsible" className="bg-porcelain py-24 text-midnight lg:py-32">
      <Container>
        <h2 className="max-w-[60ch] text-[clamp(1.125rem,1.5vw,1.375rem)] leading-relaxed text-midnight/85">
          Moving to another country for work is a serious decision. These are the commitments we make to everyone who does it through us.
        </h2>

        <ul className="mt-12 border-t border-midnight lg:mt-16">
          {principles.map((principle) => (
            <li key={principle.title} className="grid items-baseline gap-x-10 gap-y-3 border-b border-midnight/25 py-8 lg:grid-cols-12 lg:py-9">
              <h3 className="t-charter lg:col-span-7">{principle.title}</h3>
              <p className="max-w-[48ch] text-midnight/75 lg:col-span-5">{principle.description}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <TextLink href="/recruitment-policy" on="light">
            Read the recruitment policy
          </TextLink>
        </div>

        <div id="check-an-offer" className="mt-20 grid gap-x-10 gap-y-10 bg-midnight px-6 py-12 text-porcelain sm:px-10 lg:mt-28 lg:grid-cols-12 lg:px-14 lg:py-16">
          <div className="flex flex-col justify-between gap-8 lg:col-span-4">
            <h2 className="t-display-md max-w-[12ch]">Check that an offer is real.</h2>
            <div className="flex flex-col items-start gap-4">
              <Button href={portal.checkOffer}>Check an offer</Button>
              <TextLink href={`${portal.checkOffer}#report`}>Report an offer</TextLink>
            </div>
          </div>
          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
            {offerChecks.map((check) => (
              <li key={check.title} className="border-t border-line pt-5">
                <h3 className="font-semibold">{check.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-stone">{check.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
