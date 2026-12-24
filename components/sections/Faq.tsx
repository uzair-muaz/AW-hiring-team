import { Container } from "@/components/ui";
import { cn } from "@/lib/cn";
import { faqs } from "@/lib/site";

/** Questions that open in place. Native <details>, so it needs no JavaScript. Sits inside a `.faq` section. */
export function FaqList({ items, className }: { items: Array<{ q: string; a: string }>; className?: string }) {
  return (
    <div className={cn("border-t border-line", className)}>
      {items.map((item) => (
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
  );
}

/** Common questions by audience, on native <details> so they work without JavaScript. */
export function Faq() {
  return (
    <section id="faq" className="faq bg-charcoal py-24 lg:py-36">
      <Container>
        <h2 className="t-display-lg">Questions, answered plainly.</h2>

        <div className="mt-14 flex flex-col gap-16 lg:mt-20 lg:gap-20">
          {faqs.map((group) => (
            <div key={group.audience} className="grid gap-x-10 gap-y-6 lg:grid-cols-12">
              <h3 className="t-display-sm text-champagne lg:sticky lg:top-28 lg:col-span-4 lg:self-start lg:pt-7">For {group.audience.toLowerCase()}</h3>
              <FaqList items={group.items} className="lg:col-span-8" />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
