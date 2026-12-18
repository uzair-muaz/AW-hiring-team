import Image from "next/image";
import { Button } from "@/components/ui";
import { images, type SiteImage } from "@/lib/images";
import { audiences } from "@/lib/site";

type Audience = (typeof audiences)[keyof typeof audiences];

function Panel({
  id,
  audience,
  image,
  variant,
  edge = false,
}: {
  id: string;
  audience: Audience;
  image: SiteImage;
  variant: "gold" | "outline-light";
  /** Align the text with the page container's left edge (the first panel). */
  edge?: boolean;
}) {
  return (
    <article id={id} className="aud-panel relative isolate flex flex-col justify-end overflow-hidden bg-navy text-ivory lg:flex-1 lg:basis-0">
      <div className="absolute inset-x-0 top-0 -z-10 h-[420px] lg:h-[62%]">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          placeholder="blur"
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="photo object-cover object-[50%_30%]"
        />
        <div aria-hidden="true" className="photo-grade" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy via-navy/55 to-navy/25" />
      </div>
      <div aria-hidden="true" className="aud-shade absolute inset-0 -z-10 bg-navy opacity-0 transition-opacity duration-500" />

      <div
        className={`w-full max-w-[720px] px-6 pb-14 pt-[300px] md:px-10 lg:px-14 lg:pb-16 lg:pt-0 ${edge ? "lg:pl-[max(3.5rem,calc((100vw-1360px)/2+3.5rem))]" : ""}`}
      >
        <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-gold">{audience.eyebrow}</p>
        <h2 className="t-display-md mt-5 max-w-[14ch]">{audience.headline}</h2>
        <p className="t-lead mt-5 max-w-[50ch] text-ivory/80">{audience.description}</p>
        <ul className="mt-8 border-b border-ivory/20">
          {audience.points.map((point) => (
            <li key={point} className="border-t border-ivory/20 py-3.5 text-[15px] text-ivory/90">
              {point}
            </li>
          ))}
        </ul>
        <Button href={audience.cta.href} variant={variant} className="mt-9">
          {audience.cta.label}
        </Button>
      </div>
    </article>
  );
}

/** Two full-height panels, one per audience. On desktop the hovered panel widens and the other recedes. */
export function AudiencePaths() {
  return (
    <section aria-label="Who we work with" className="aud flex flex-col bg-navy lg:h-[92vh] lg:min-h-[720px] lg:flex-row">
      <Panel id="candidates" audience={audiences.candidates} image={images.candidates} variant="gold" edge />
      <Panel id="employers" audience={audiences.employers} image={images.employers} variant="outline-light" />
    </section>
  );
}
