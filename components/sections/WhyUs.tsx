import { Reveal } from "@/components/animations";
import { Container, Eyebrow } from "@/components/ui";
import { pillars } from "@/lib/site";

/** Editorial contents-page layout: the headline holds on the left while four principles run past on the right. */
export function WhyUs() {
  return (
    <section id="why" className="bg-sand py-24 text-navy lg:py-36">
      <Container className="grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Eyebrow>Why AW-TEAM</Eyebrow>
            <h2 className="t-display-lg mt-7 max-w-[13ch]">
              Recruitment built around people, not just <span className="accent-on-light">positions.</span>
            </h2>
          </div>
        </div>

        <ul className="lg:col-span-6 lg:col-start-7">
          {pillars.map((pillar) => (
            <li key={pillar.title} className="border-t border-navy/20 last:border-b">
              <Reveal y={20} className="grid grid-cols-[auto_1fr] gap-x-5 py-10 lg:gap-x-8 lg:py-14">
                {/* The same gold mark as the trust bar. No numerals: the process above is the numbered list. */}
                <span aria-hidden="true" className="mt-[0.46em] size-2 rotate-45 bg-gold-deep text-[clamp(1.75rem,3vw,2.75rem)]" />
                <div>
                  <h3 className="t-display-md">{pillar.title}</h3>
                  <p className="t-lead mt-4 max-w-[44ch] text-slate-warm">{pillar.description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
