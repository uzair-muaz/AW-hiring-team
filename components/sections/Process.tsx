import { Container } from "@/components/ui";
import { cn } from "@/lib/cn";
import { recruitmentSteps, site, type Actor } from "@/lib/site";

const actors: Array<{ key: Actor; label: string }> = [
  { key: "you", label: "Candidate" },
  { key: "agency", label: site.name },
  { key: "employer", label: "Employer" },
];

/**
 * The four steps as a chart: a column for each step, a row for each side. The filled cell marks who moves
 * the step forward. On phones each step is a block with its three rows named.
 */
export function Process() {
  return (
    <section id="journey" className="bg-graphite py-24 lg:py-32">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="t-display-lg max-w-[13ch]">A clear path from ambition to opportunity.</h2>
          <p className="flex max-w-[34ch] items-start gap-3 text-stone lg:pb-2">
            <span aria-hidden="true" className="mt-1.5 size-3.5 shrink-0 bg-champagne" />
            The filled box shows who moves each step forward. The others have a part in it too.
          </p>
        </div>

        <div className="mt-14 lg:mt-24 lg:grid lg:grid-cols-[8.5rem_1fr]">
          {/* Row names. Each cell repeats its own for phones and screen readers. */}
          <div aria-hidden="true" className="hidden lg:grid lg:grid-rows-[7.5rem_repeat(3,minmax(9.5rem,auto))]">
            <span />
            {actors.map((actor) => (
              <span key={actor.key} className="border-t border-porcelain/20 pt-6 text-[15px] font-semibold">
                {actor.label}
              </span>
            ))}
          </div>

          <ol className="grid gap-y-14 lg:grid-flow-col lg:grid-cols-4 lg:grid-rows-[7.5rem_repeat(3,minmax(9.5rem,auto))] lg:gap-y-0">
            {recruitmentSteps.map((step, n) => (
              <li key={step.title} className="lg:row-span-4 lg:grid lg:grid-rows-subgrid">
                <h3 className="t-display-sm pb-6 lg:max-w-[12ch] lg:pl-6">
                  <span className="mr-3 text-champagne">{n + 1}</span>
                  {step.title}
                </h3>
                <dl className="lg:row-span-3 lg:grid lg:grid-rows-subgrid">
                  {actors.map((actor) => {
                    const lead = step.lead === actor.key;
                    return (
                      <div key={actor.key} className={cn("border-t border-porcelain/20 px-5 py-5 lg:px-6 lg:py-6", lead && "border-champagne bg-champagne text-midnight")}>
                        <dt className={cn("text-[14px] font-semibold lg:sr-only", !lead && "text-porcelain")}>{actor.label}</dt>
                        <dd className={cn("mt-1 text-[15px] leading-relaxed lg:mt-0", lead ? "font-medium" : "text-stone")}>{step[actor.key]}</dd>
                      </div>
                    );
                  })}
                </dl>
              </li>
            ))}
          </ol>
        </div>

        <p className="mt-12 max-w-[60ch] border-t border-porcelain/20 pt-8 text-stone lg:mt-0">
          Registering or applying does not guarantee a job or a visa. The employer makes the final selection.
        </p>
      </Container>
    </section>
  );
}
