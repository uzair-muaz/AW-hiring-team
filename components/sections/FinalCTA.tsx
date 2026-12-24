import { ParallaxImage } from "@/components/animations";
import { Button, Container } from "@/components/ui";
import { images } from "@/lib/images";
import { portal } from "@/lib/site";

const paths = [
  { title: "Looking for work?", description: "Read every open role in full. Applying is free.", action: "Find Opportunities", href: portal.jobs },
  { title: "Need to hire?", description: "Tell us the roles, how many people and when.", action: "Hire Talent", href: "/employers#enquiry" },
];

/** Closing statement over a full-width photograph, then one next step for each audience on a plain band, clear of the picture. */
export function FinalCTA() {
  return (
    <section className="bg-midnight">
      <div className="relative isolate overflow-hidden">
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
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-midnight from-[38%] via-midnight/10 via-[60%] to-midnight lg:from-midnight/90 lg:from-[38%] lg:via-midnight/10 lg:via-[64%]" />
        <Container className="min-h-[66svh] pt-24 md:pt-28 lg:min-h-[72svh]">
          <h2 className="t-display-lg text-balance">
            <span className="block">The world is full of opportunity.</span>
            <span className="accent block">Let’s help you reach it.</span>
          </h2>
        </Container>
      </div>

      <Container className="grid gap-12 pb-20 pt-10 sm:grid-cols-2 sm:gap-10 lg:pb-28">
        {paths.map((path, n) => (
          <div key={path.title} className="flex flex-col items-start border-t border-porcelain/35 pt-7">
            <h3 className="t-display-md">{path.title}</h3>
            <p className="mb-8 mt-3 max-w-[40ch] text-stone">{path.description}</p>
            <Button href={path.href} variant={n === 0 ? "primary" : "outline"} className="mt-auto w-full sm:w-auto">
              {path.action}
            </Button>
          </div>
        ))}
      </Container>
    </section>
  );
}
