import { Button, Container } from "@/components/ui";
import { portal } from "@/lib/site";
import { HeroMap } from "./HeroMap";

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

/**
 * First screen: the proposition on the left, the corridor itself on the right as a living map.
 * On desktop it stops short of the full screen by the height of the trust bar that follows it.
 */
export function Hero() {
  return (
    <section
      id="top"
      className="relative isolate flex flex-col overflow-hidden bg-navy pb-8 text-ivory lg:min-h-[max(calc(100svh-4.75rem-1px),640px)] lg:justify-center lg:pb-0"
    >
      <Container className="relative z-10 pb-6 pt-28 lg:pb-16 lg:pt-32">
        <div className="lg:max-w-[62%]">
          <p
            className="fade-up flex items-center gap-3 text-[11px] font-semibold uppercase leading-none tracking-[0.14em] text-gold sm:text-[12px] sm:tracking-[0.22em]"
            style={i(-3)}
          >
            <span aria-hidden="true" className="h-px w-6 shrink-0 bg-gold sm:w-8" />
            From East Africa to the world
          </p>

          <h1 className="t-display-xl mt-6 lg:mt-8">
            <span className="line-mask">
              <span style={i(0)}>Your ambition</span>
            </span>
            <span className="line-mask">
              <span style={i(1)}>knows no</span>
            </span>
            <span className="line-mask">
              <span className="accent-on-dark" style={i(2)}>
                borders.
              </span>
            </span>
          </h1>

          <p className="fade-up t-lead mt-6 max-w-[46ch] text-ivory/80 lg:mt-9" style={i(2)}>
            Connecting skilled, semi-skilled and support talent from East Africa to leading employers across the Middle
            East and beyond.
          </p>

          <div className="fade-up mt-8 flex flex-col gap-3 sm:flex-row lg:mt-11" style={i(3)}>
            <Button href={portal.register}>Explore Opportunities</Button>
            <Button href="#employers" variant="outline-light" arrow={false}>
              Partner With Us
            </Button>
          </div>
        </div>
      </Container>

      <HeroMap />
    </section>
  );
}
