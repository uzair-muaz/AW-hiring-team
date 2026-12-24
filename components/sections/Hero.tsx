import Image from "next/image";
import { Button, Container } from "@/components/ui";
import { images } from "@/lib/images";
import { markets, originCountries, portal } from "@/lib/site";

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

const current = markets.find((market) => market.status === "current");

/**
 * First screen: one photograph across the whole width, no second picture. The headline stands on its dark wall
 * on desktop and below the faces on phones. The entrance is CSS only (globals.css), so it runs before hydration.
 */
export function Hero() {
  const { src, alt } = images.hero;
  return (
    <section id="top" className="relative isolate overflow-hidden bg-midnight">
      <div className="hero-photo absolute inset-x-0 top-9 -z-10 h-[104vw] max-h-[78svh] lg:top-0 lg:h-[min(100%,62.5vw)] lg:max-h-none">
        <div className="hero-picture absolute inset-0">
          <Image src={src} alt={alt} fill preload sizes="(min-width: 1024px) max(100vw, 178svh), 185vw" className="photo hero-crop object-cover" />
          <div aria-hidden="true" className="photo-grade" />
        </div>
      </div>
      <div aria-hidden="true" className="hero-shade absolute inset-0 -z-10 hidden lg:block" />
      {/* Keeps the navigation readable over the lit arches. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-midnight/85 to-transparent" />

      <Container className="flex min-h-[100svh] flex-col pb-8 pt-[min(73vw,45svh)] lg:min-h-[max(100svh,720px)] lg:pb-10 lg:pt-32">
        <div className="mt-auto lg:my-auto lg:w-[54%]">
          <p className="fade-up t-label max-xl:leading-[1.7]! text-champagne lg:max-xl:max-w-80" style={i(0)}>
            Global talent. <span className="whitespace-nowrap">International opportunity.</span>
          </p>

          <h1 className="t-display-xl mt-5 lg:mt-7">
            <span className="line-mask">
              <span style={i(0)}>Your ambition</span>
            </span>
            <span className="line-mask">
              <span style={i(1)}>knows no</span>
            </span>
            <span className="line-mask">
              <span style={i(2)} className="accent">
                borders.
              </span>
            </span>
          </h1>

          <p className="fade-up t-lead mt-6 max-w-[46ch] text-porcelain/85 lg:mt-8" style={i(1)}>
            We connect skilled African professionals with employment opportunities in the UAE through a transparent, people-first recruitment process.
          </p>

          <div className="fade-up mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4 lg:mt-10" style={i(2)}>
            <Button href={portal.jobs}>Explore Opportunities</Button>
            <Button href="/employers" variant="outline" arrow={false}>
              Hire Talent
            </Button>
          </div>
        </div>

        {/* The corridor, stated once: where people come from and where the work is. */}
        <p className="fade-up mt-9 flex items-center gap-x-3 whitespace-nowrap! text-[13px] sm:gap-x-5 sm:text-[14px] font-medium text-porcelain/85 lg:mt-0" style={i(3)}>
          <span>{originCountries.join(", ")}</span>
          <svg aria-hidden="true" viewBox="0 0 56 8" className="h-2 w-10 shrink-0 fill-none sm:w-14 stroke-champagne" strokeWidth={1}>
            <path d="M0 4h55M51 0.5 55 4l-4 3.5" />
          </svg>
          <span className="sr-only">to</span>
          <span>{current?.place.split(" · ").join(", ")}</span>
        </p>
      </Container>
    </section>
  );
}
