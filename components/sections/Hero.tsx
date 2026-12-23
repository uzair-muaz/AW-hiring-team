import Image from "next/image";
import { Button, Container } from "@/components/ui";
import { cn } from "@/lib/cn";
import { images } from "@/lib/images";
import { corridor, markets, portal } from "@/lib/site";

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

const current = markets.find((market) => market.status === "current");

/** The three facts that close the first screen. */
const facts = [
  { term: "Talent from", detail: corridor.origin },
  { term: "Current focus", detail: current?.country ?? corridor.destination },
  { term: "The vision", detail: `The wider ${corridor.destination}` },
];

/**
 * First screen. The photograph is on the right on desktop and above the headline on phones and tablets.
 * The entrance is CSS only (globals.css), so it runs before hydration.
 */
export function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden bg-midnight">
      <div className="hero-frame absolute inset-x-0 top-16 -z-10 h-[112vw] lg:inset-y-0 lg:left-auto lg:h-auto lg:w-[42%]">
        <div className="hero-picture absolute inset-0">
          <Image
            src={images.hero.src}
            alt={images.hero.alt}
            fill
            priority
            placeholder="blur"
            sizes="(min-width: 1024px) 42vw, 100vw"
            className="photo object-cover object-top lg:object-center"
          />
          <div aria-hidden="true" className="photo-grade" />
        </div>
        {/* Scrims: under the navigation on desktop, and on phones and tablets down into the text. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 hidden h-44 bg-gradient-to-b from-midnight/90 to-transparent lg:block" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent from-[40%] via-midnight/85 via-[66%] to-midnight to-[88%] lg:hidden" />
      </div>

      <Container className="flex min-h-[100svh] flex-col justify-end pb-9 pt-[calc(4rem+62vw)] lg:min-h-[max(100svh,740px)] lg:pb-12 lg:pt-32">
        <div className="lg:w-[52%]">
          <p className="fade-up t-label flex items-center gap-4 text-champagne" style={i(0)}>
            {corridor.origin}
            <svg aria-hidden="true" viewBox="0 0 56 8" className="h-2 w-14 fill-none stroke-current" strokeWidth={1}>
              <path d="M0 4h55M51 0.5 55 4l-4 3.5" />
            </svg>
            <span className="sr-only">to the</span>
            {corridor.destination}
          </p>

          <h1 className="t-display-xl mt-7 lg:mt-9">
            <span className="line-mask">
              <span style={i(0)}>Your ambition</span>
            </span>
            <span className="line-mask">
              <span style={i(1)}>
                knows <span className="accent">no</span>
              </span>
            </span>
            <span className="line-mask">
              <span style={i(2)} className="accent">
                borders.
              </span>
            </span>
          </h1>

          <p className="fade-up t-lead mt-7 max-w-[46ch] text-porcelain/85 lg:mt-9 lg:text-stone" style={i(1)}>
            We connect skilled people from Africa with employers in the United Arab Emirates. Applying is free, and you can follow each application in your account.
          </p>

          <div className="fade-up mt-9 flex flex-col gap-3 sm:flex-row sm:gap-4" style={i(2)}>
            <Button href={portal.jobs}>Find Jobs</Button>
            <Button href="/employers" variant="outline" arrow={false}>
              For Employers
            </Button>
          </div>

          <dl className="fade-up mt-10 border-t border-line sm:mt-12 sm:flex sm:gap-x-12 sm:pt-6 lg:mt-16" style={i(3)}>
            {facts.map((fact, n) => (
              <div
                key={fact.term}
                className={cn(
                  "flex items-baseline justify-between gap-6 border-b border-line py-3.5 sm:block sm:border-0 sm:py-0",
                  n === 0 && "hidden xl:block",
                )}
              >
                <dt className="text-[11px] font-semibold uppercase leading-none tracking-[0.2em] text-stone">{fact.term}</dt>
                <dd className="whitespace-nowrap font-display text-[20px] font-medium leading-tight text-porcelain sm:mt-2.5 lg:text-[22px]">{fact.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>

      {/* A second, smaller frame set into the corner of the photograph: where the work is. Desktop only. */}
      <figure className="hero-frame absolute bottom-12 left-[58%] hidden w-[15.5vw] min-w-[190px] max-w-[260px] -translate-x-[30%] border-[6px] border-midnight lg:block" style={i(3)}>
        <div className="hero-picture relative aspect-[4/3]">
          <Image src={images.dubaiDusk.src} alt={images.dubaiDusk.alt} fill placeholder="blur" sizes="260px" className="photo object-cover" />
          <div aria-hidden="true" className="photo-grade" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-midnight/90 to-transparent" />
        </div>
        <figcaption className="absolute bottom-3 left-3 text-[10px] font-semibold uppercase leading-none tracking-[0.2em] text-porcelain">Dubai, UAE</figcaption>
      </figure>
    </section>
  );
}
