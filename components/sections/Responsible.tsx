import { Container, Eyebrow } from "@/components/ui";
import { principles } from "@/lib/site";

/** Responsible recruitment: five commitments, stated plainly. No legal or licensing claims. */
export function Responsible() {
  return (
    <section id="responsible" className="bg-charcoal py-24 lg:py-36">
      <Container className="grid gap-x-10 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Eyebrow>Responsible recruitment</Eyebrow>
            <h2 className="t-display-lg mt-8 max-w-[13ch]">A responsible way to recruit across borders.</h2>
            <p className="mt-8 max-w-[44ch] text-stone">
              Moving to another country for work is a serious decision. These are the commitments AW works to, for every
              candidate and every employer.
            </p>
          </div>
        </div>

        <ul className="border-t border-line lg:col-span-6 lg:col-start-7">
          {principles.map((principle) => (
            <li key={principle.title} className="grid gap-x-8 gap-y-2 border-b border-line py-8 sm:grid-cols-[13rem_1fr] lg:py-10">
              <h3 className="t-display-sm">{principle.title}</h3>
              <p className="max-w-[46ch] text-[15px] leading-relaxed text-stone sm:pt-1.5">{principle.description}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
