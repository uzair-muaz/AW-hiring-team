import { Container } from "@/components/ui";
import { trustPoints } from "@/lib/site";

/**
 * Four positioning statements on one quiet bar that closes the first screen.
 * Small and ruled on purpose, so they read as credentials under the hero
 * and do not compete with the headlines. Deliberately free of figures.
 */
export function TrustStrip() {
  return (
    <section aria-label="What AW-TEAM stands for" className="border-t border-ivory/10 bg-navy text-ivory">
      <Container>
        <ul className="grid grid-cols-2 lg:grid-cols-4">
          {trustPoints.map((point, i) => (
            <li
              key={point}
              className={`flex items-center gap-3.5 border-ivory/10 py-5 lg:h-[4.75rem] lg:py-0 ${i % 2 === 1 ? "max-lg:border-l max-lg:pl-5" : ""} ${i > 1 ? "max-lg:border-t" : ""} ${i > 0 ? "lg:border-l lg:pl-8" : ""}`}
            >
              <span aria-hidden="true" className="size-[7px] shrink-0 rotate-45 bg-gold" />
              <span className="text-[11px] font-semibold uppercase leading-snug tracking-[0.14em] text-ivory/85 sm:text-[12px] sm:tracking-[0.18em]">
                {point}
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
