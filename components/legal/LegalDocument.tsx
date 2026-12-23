import { Container } from "@/components/ui";
import { legal } from "@/lib/site";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

/**
 * A fact only the business can supply. It prints as a marked note, so a reader can see that the
 * detail is still missing and nobody mistakes a guess for a statement.
 */
export function Tbc({ children }: { children: React.ReactNode }) {
  return (
    <mark className="bg-champagne/25 px-1.5 py-0.5 text-[0.94em] font-medium text-midnight [box-decoration-break:clone]">
      To be confirmed: {children}
    </mark>
  );
}

/** One legal page: a midnight title band, then the text on porcelain beside a contents list. */
export function LegalDocument({
  title,
  lead,
  sections,
}: {
  title: string;
  lead: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <section className="border-b border-line">
        <Container className="pb-14 pt-16 lg:pb-20 lg:pt-24">
          <p className="t-label text-champagne">Legal</p>
          <h1 className="t-display-lg mt-7 max-w-[16ch]">{title}</h1>
          <p className="t-lead mt-7 max-w-[58ch] text-stone">{lead}</p>
          <p className="mt-8 text-[13px] text-stone">Last updated {legal.updated}</p>
          <p className="mt-8 max-w-[70ch] border-l-2 border-champagne bg-charcoal px-5 py-4 text-[14.5px] leading-relaxed text-porcelain/90">
            <strong className="font-semibold text-porcelain">Draft, not yet reviewed by a lawyer.</strong> This page describes how the portal
            works today. The highlighted details are still to be supplied by the business, and the whole text should be reviewed before launch.
          </p>
        </Container>
      </section>

      <section className="bg-porcelain text-midnight">
        <Container className="grid gap-x-16 gap-y-10 py-14 lg:grid-cols-12 lg:py-24">
          <nav aria-label="On this page" className="lg:col-span-4 xl:col-span-3">
            <div className="lg:sticky lg:top-10">
              <p className="t-label text-champagne-ink">On this page</p>
              <ol className="mt-5 border-t border-midnight/15">
                {sections.map((section, i) => (
                  <li key={section.id} className="border-b border-midnight/15">
                    <a
                      href={`#${section.id}`}
                      className="flex min-h-11 items-baseline gap-3 py-2.5 text-[14.5px] leading-snug text-midnight/75 transition-colors duration-200 hover:text-midnight"
                    >
                      <span className="w-6 shrink-0 text-[12px] font-semibold tabular-nums text-champagne-ink">{String(i + 1).padStart(2, "0")}</span>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <div className="legal-prose max-w-[68ch] lg:col-span-8 xl:col-start-5">
            {sections.map((section, i) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-10 border-t border-midnight/15 pb-12 pt-8 first:border-t-0 first:pt-0">
                <p className="text-[12px] font-semibold tabular-nums tracking-[0.2em] text-champagne-ink">{String(i + 1).padStart(2, "0")}</p>
                <h2 id={`${section.id}-title`} className="t-display-sm mt-3">
                  {section.title}
                </h2>
                <div className="mt-5">{section.body}</div>
              </section>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
