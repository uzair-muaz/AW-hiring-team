import { ParallaxImage, Reveal, ScrollText } from "@/components/animations";
import { Container, Eyebrow, TextLink } from "@/components/ui";
import { images } from "@/lib/images";
import { destinationCountries, originCountries } from "@/lib/site";

export function Mission() {
  return (
    <section id="mission" className="bg-ivory py-24 text-navy lg:py-40">
      <Container className="grid items-start gap-14 lg:grid-cols-12 lg:gap-10">
        <ParallaxImage
          src={images.mission.src}
          alt={images.mission.alt}
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="aspect-[4/5] lg:col-span-5"
          imageClassName="object-[90%_50%]"
        />

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-6">
          <Eyebrow>Who we are</Eyebrow>
          <ScrollText
            text="Opportunity should never be limited by geography."
            accent={["geography."]}
            className="t-display-lg mt-7"
          />
          <Reveal className="mt-10 flex max-w-[58ch] flex-col gap-5 text-[17px] text-slate-warm" stagger={0.08}>
            <p className="t-display-sm text-navy">Talent exists everywhere. Opportunity doesn&rsquo;t always reach everyone.</p>
            <p>
              At AW-TEAM, we believe meaningful employment can transform lives, strengthen communities and help
              businesses build stronger teams.
            </p>
            <p>
              Our focus is connecting motivated people from {originCountries.join(", ")} and neighbouring countries
              with employers in the {destinationCountries.join(", ")} and beyond.
            </p>
            <p>
              We bring people and opportunities closer together through a recruitment experience built on trust,
              transparency and ambition.
            </p>
            <div className="pt-3">
              <TextLink href="#why">Discover Our Story</TextLink>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
