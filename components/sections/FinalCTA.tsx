import { ParallaxImage } from "@/components/animations";
import { Button, Container } from "@/components/ui";
import { images } from "@/lib/images";
import { portal } from "@/lib/site";

/** Closing statement over a full-width photograph. The text sits clear of the traveller, so the picture does not drift here. */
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
        className="!absolute inset-x-0 bottom-0 top-[24%] -z-20 lg:top-0"
        imageClassName="object-[86%_50%] lg:object-[60%_60%]"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-midnight from-[30%] via-midnight/20 via-[54%] to-midnight/85 lg:from-midnight/85 lg:from-[30%] lg:via-midnight/20 lg:via-[62%]" />

      <Container className="flex min-h-[84svh] flex-col justify-between pb-14 pt-24 md:pb-24 md:pt-28 lg:min-h-[88svh]">
        <h2 className="t-display-lg text-balance">
          <span className="block">The world is full of opportunity.</span>
          <span className="accent block">Let’s help you reach it.</span>
        </h2>
        <div className="mt-20 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4">
          <Button href={portal.jobs}>Find Opportunities</Button>
          <Button href="/employers" variant="outline">
            Hire Talent
          </Button>
        </div>
      </Container>
    </section>
  );
}
