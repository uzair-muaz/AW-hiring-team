import { Container, TextLink } from "@/components/ui";
import { principles } from "@/lib/site";

/** AW-TEAM's commitments, set as a charter. No legal or licensing claims. */
export function Responsible() {
  return (
    <section id="responsible" className="bg-porcelain py-24 text-midnight lg:py-32">
      <Container>
        <h2 className="max-w-[60ch] text-[clamp(1.125rem,1.5vw,1.375rem)] leading-relaxed text-midnight/85">
          Moving to another country for work is a serious decision. These are the commitments we make to everyone who does it through us.
        </h2>

        <ul className="mt-12 border-t border-midnight lg:mt-16">
          {principles.map((principle) => (
            <li key={principle.title} className="grid items-baseline gap-x-10 gap-y-3 border-b border-midnight/25 py-8 lg:grid-cols-12 lg:py-9">
              <h3 className="t-charter lg:col-span-7">{principle.title}</h3>
              <p className="max-w-[48ch] text-midnight/75 lg:col-span-5">{principle.description}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <TextLink href="/recruitment-policy" on="light">
            Read the recruitment policy
          </TextLink>
        </div>
      </Container>
    </section>
  );
}
