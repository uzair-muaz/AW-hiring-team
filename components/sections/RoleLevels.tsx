import { Reveal } from "@/components/animations";
import { Container, Eyebrow, TextLink } from "@/components/ui";
import { portal, roleLevels } from "@/lib/site";

/** Three bars, filled up to the level: a small ladder that needs no numbers. */
function LevelMark({ level }: { level: number }) {
  return (
    <span aria-hidden="true" className="flex items-end gap-1.5">
      {[0, 1, 2].map((bar) => (
        <span
          key={bar}
          className={`w-6 ${bar <= level ? "bg-gold" : "bg-ivory/15"}`}
          style={{ height: 6 + bar * 7 }}
        />
      ))}
    </span>
  );
}

/** Each column starts one step higher than the one before it on desktop, whatever its text length. */
const STEP = ["lg:mt-32", "lg:mt-16", ""];

/**
 * Makes the range of roles explicit: support, semi-skilled and skilled or
 * professional work. The columns step upwards on desktop, like a ladder.
 */
export function RoleLevels() {
  return (
    <section id="roles" className="bg-navy py-24 text-ivory lg:py-36">
      <Container>
        <Eyebrow tone="dark">Roles at every level</Eyebrow>
        <h2 className="t-display-lg mt-7 max-w-[17ch]">
          From a first job abroad to a <span className="accent-on-dark">specialist</span> career.
        </h2>
        <p className="t-lead mt-7 max-w-[50ch] text-ivory/75">
          Employers look for people at every level of skill and experience: support, semi-skilled and skilled. So do
          we.
        </p>

        <Reveal stagger={0.1} className="mt-14 grid gap-12 lg:mt-16 lg:grid-cols-3 lg:items-start lg:gap-10">
          {roleLevels.map((level, n) => (
            <article key={level.title} className={`flex flex-col border-t border-ivory/20 pt-8 ${STEP[n] ?? ""}`}>
              <LevelMark level={n} />
              <h3 className="t-display-md mt-7 max-w-[14ch]">{level.title}</h3>
              <p className="mt-4 max-w-[40ch] text-[16px] text-ivory/75">{level.description}</p>
              <p className="mt-9 text-[12px] font-semibold uppercase tracking-[0.2em] text-gold">Typical roles</p>
              <ul className="mt-3 border-b border-ivory/15">
                {level.examples.map((example) => (
                  <li key={example} className="border-t border-ivory/15 py-3 text-[15px] text-ivory/90">
                    {example}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </Reveal>

        <div className="mt-14 flex flex-col gap-6 border-t border-ivory/15 pt-8 lg:mt-16 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-[62ch] text-[14px] text-mist">
            These are examples of role types, not current vacancies. Available positions depend on employer demand, and
            each role has its own requirements.
          </p>
          <TextLink href={portal.register} tone="dark">
            Register your interest
          </TextLink>
        </div>
      </Container>
    </section>
  );
}
