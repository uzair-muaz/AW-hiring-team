import { Container, Eyebrow } from "@/components/ui";
import { faqs } from "@/lib/site";

/**
 * Common questions, grouped by audience. Built on native <details>, so it works without
 * JavaScript and with a keyboard; the opening animation is CSS (globals.css).
 */
export function Faq() {
  return (
    <section id="faq" className="faq bg-graphite py-24 lg:py-36">
      <Container>
        <Eyebrow>Questions</Eyebrow>
        <h2 className="t-display-lg mt-8">Common questions.</h2>

        <div className="mt-14 flex flex-col gap-16 lg:mt-20 lg:gap-20">
          {faqs.map((group) => (
            <div key={group.audience} className="grid gap-x-10 gap-y-6 lg:grid-cols-12">
              <h3 className="t-label text-stone lg:col-span-3 lg:pt-9">{group.audience}</h3>
              <div className="border-t border-line lg:col-span-8 lg:col-start-5">
                {group.items.map((item) => (
                  <details key={item.q} className="group border-b border-line">
                    <summary className="flex min-h-[4.5rem] items-center justify-between gap-6 py-5 lg:min-h-[5.5rem]">
                      <span className="font-display text-[1.375rem] font-medium leading-tight transition-colors duration-200 group-hover:text-champagne lg:text-[1.625rem]">
                        {item.q}
                      </span>
                      <span aria-hidden="true" className="faq-sign relative size-4 shrink-0 text-champagne" />
                    </summary>
                    <p className="max-w-[62ch] pb-8 text-stone">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
