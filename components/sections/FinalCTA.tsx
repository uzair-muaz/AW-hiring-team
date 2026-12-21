import { ParallaxImage } from "@/components/animations";
import { Button, Container } from "@/components/ui";
import { images } from "@/lib/images";
import { portal } from "@/lib/site";

/**
 * Closing statement over a full-width photograph, with one action for each audience.
 * The statement sits in the sky and the actions over the water, so the skyline
 * between them stays clear. The picture does not drift here, to keep that true.
 */
export function FinalCTA() {
  return (
    <section className="relative isolate overflow-hidden bg-midnight">
      <ParallaxImage
        src={images.closing.src}
        alt={images.closing.alt}
        sizes="100vw"
        reveal={false}
        parallax={false}
        develop
        grade={false}
        className="!absolute inset-0 -z-20"
        imageClassName="object-[72%_50%] md:object-[50%_30%]"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-midnight/80 via-midnight/30 to-midnight/85" />

      <Container className="flex min-h-[84svh] flex-col justify-between pb-14 pt-24 md:pb-24 md:pt-28 lg:min-h-[88svh]">
        <h2 className="t-display-lg text-balance">
          <span className="block">The world is full of opportunity.</span>
          <span className="accent block">Let’s help you reach it.</span>
        </h2>
        <div className="mt-20 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4">
          <Button href={portal.register}>Find Opportunities</Button>
          <Button href="#contact" variant="outline">
            Hire Talent
          </Button>
        </div>
      </Container>
    </section>
  );
}
