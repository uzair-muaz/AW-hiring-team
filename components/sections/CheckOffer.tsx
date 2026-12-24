import { Button, Container, Photo, TextLink } from "@/components/ui";
import { images } from "@/lib/images";
import { offerChecks, portal } from "@/lib/site";

/**
 * How to tell a real offer from a false one, beside a full-height photograph that fades into the ground.
 * On narrower desktops the photograph runs past the right edge, so the letter stays clear of the text.
 */
export function CheckOffer() {
  return (
    <section id="check-an-offer" className="relative isolate overflow-hidden bg-midnight">
      <Photo
        image={images.readOffer}
        sizes="(min-width: 1280px) 75vw, 100vw"
        className="fade-bottom fade-side-xl aspect-[3/2] md:aspect-[2/1] xl:absolute xl:inset-y-0 xl:right-[min(0px,calc((100vw-1700px)*0.4))] xl:-z-10 xl:aspect-[3/2]"
        imageClassName="object-[50%_12%]"
      />
      <Container className="pb-20 pt-6 lg:pb-28 xl:py-32">
        <div className="xl:w-[47%]">
          <h2 className="t-display-lg max-w-[11ch]">Check that an offer is real.</h2>
          <ul className="mt-10 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:mt-14">
            {offerChecks.map((check) => (
              <li key={check.title} className="border-t border-porcelain/25 pt-5">
                <h3 className="font-semibold">{check.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-stone">{check.short}</p>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 lg:mt-12">
            <Button href={portal.checkOffer}>Check an offer</Button>
            <TextLink href={`${portal.checkOffer}#report`}>Report an offer</TextLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
