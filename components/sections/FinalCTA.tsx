import { ParallaxImage } from "@/components/animations";
import { Button, Container } from "@/components/ui";
import { images } from "@/lib/images";
import { portal } from "@/lib/site";

export function FinalCTA() {
  return (
    <section className="relative isolate overflow-hidden bg-navy text-ivory">
      <ParallaxImage
        src={images.closing.src}
        alt={images.closing.alt}
        sizes="100vw"
        reveal={false}
        develop
        // The sunset's gold is the brand's gold, so this one keeps its own colour.
        grade={false}
        className="!absolute inset-0 -z-10"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/95 via-navy/70 to-navy/30" />

      <Container className="flex min-h-[78vh] flex-col justify-center py-28 lg:py-40">
        <h2 className="t-display-lg max-w-[18ch]">
          The world is full of opportunity. Let&rsquo;s help you <span className="accent-on-dark">reach it.</span>
        </h2>
        <p className="t-lead mt-8 max-w-[50ch] text-ivory/80">
          Whether you&rsquo;re building your career or building your workforce, AW-TEAM is ready to start the
          conversation.
        </p>
        <div className="mt-11 flex flex-col gap-3 sm:flex-row">
          <Button href={portal.register}>I&rsquo;m Looking for Opportunities</Button>
          <Button href="#contact" variant="outline-light">
            I&rsquo;m Hiring Talent
          </Button>
        </div>
      </Container>
    </section>
  );
}
