import type { Metadata } from "next";
import { EnquiryForm } from "@/components/employers/EnquiryForm";
import { FaqList } from "@/components/sections/Faq";
import { Button, Container, Photo, TextLink } from "@/components/ui";
import { images } from "@/lib/images";
import { faqs, industries, originCountries, responsibilities, screening, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "For employers",
  description: `How ${site.name} recruits East African talent for employers in the United Arab Emirates, and how to send us your requirements.`,
  alternates: { canonical: "/employers" },
};

const questions = faqs.find((group) => group.audience === "Employers")?.items ?? [];

/** What makes an enquiry quick to answer. */
const include = [
  "The job titles, and how many people for each",
  "Where the work is, and when it should start",
  "The pay, and what you provide: accommodation, transport, meals",
  "Anything a candidate must have, such as a licence or a language",
];

/** The employer's own page: what AW-TEAM recruits, how it screens, who does what, and the enquiry form. */
export default function EmployersPage() {
  return (
    <>
      <section className="relative isolate grid bg-midnight lg:min-h-[max(100svh,680px)] lg:grid-cols-2">
        {/* Keeps the navigation readable over the photograph. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-44 bg-gradient-to-b from-midnight via-midnight/75 to-transparent lg:block" />
        <div className="flex flex-col justify-center px-6 pb-16 pt-36 md:px-10 lg:py-36 lg:pl-[max(3.5rem,calc((100vw-1360px)/2+3.5rem))] lg:pr-16">
          <h1 className="t-display-lg max-w-[12ch]">Build a workforce with the right people.</h1>
          <p className="t-lead mt-8 max-w-[44ch] text-stone">
            Tell us the roles you need to fill in the Emirates. We find and screen people in {originCountries.slice(0, -1).join(", ")} and{" "}
            {originCountries.at(-1)}, and you choose who to hire.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
            <Button href="#enquiry">Send Your Requirements</Button>
            <Button href="#how-we-screen" variant="outline" arrow={false}>
              How We Screen
            </Button>
          </div>
        </div>
        <Photo image={images.employersTop} priority sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[3/2] lg:aspect-auto" imageClassName="object-[56%_50%]" />
      </section>

      <section className="bg-charcoal py-20 lg:py-32">
        <Container>
          <h2 className="t-display-lg max-w-[16ch]">Roles we recruit for.</h2>
          <dl className="mt-12 border-t border-line lg:mt-16">
            {industries.map((industry) => (
              <div key={industry.key} className="grid items-baseline gap-x-10 gap-y-2 border-b border-line py-6 lg:grid-cols-12 lg:py-7">
                <dt className="t-display-sm lg:col-span-5">{industry.title}</dt>
                <dd className="text-stone lg:col-span-7">{industry.roles.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section id="how-we-screen" className="bg-porcelain py-20 text-midnight lg:py-32">
        <Container className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <h2 className="t-display-lg max-w-[10ch]">How we screen.</h2>
              <p className="mt-8 max-w-[40ch] text-midnight/75">
                Every applicant goes through the same steps, and you see only the people who fit. References or other checks are not part of these steps. If you
                need them, say so in your enquiry.
              </p>
            </div>
          </div>
          <ol className="border-t border-midnight lg:col-span-7">
            {screening.map((step, n) => (
              <li key={step.title} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-midnight/25 py-7 lg:py-8">
                <span className="font-display text-[1.75rem] leading-none text-champagne-ink">{n + 1}</span>
                <div>
                  <h3 className="t-display-sm">{step.title}</h3>
                  <p className="mt-2.5 max-w-[52ch] text-midnight/75">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-label="Who does what" className="grid lg:grid-cols-2">
        {responsibilities.map((side, n) => (
          <div
            key={side.title}
            className={
              n === 0
                ? "bg-midnight px-6 py-16 md:px-10 lg:py-28 lg:pl-[max(3.5rem,calc((100vw-1360px)/2+3.5rem))] lg:pr-16"
                : "bg-white px-6 py-16 text-midnight md:px-10 lg:py-28 lg:pl-16 lg:pr-[max(3.5rem,calc((100vw-1360px)/2+3.5rem))]"
            }
          >
            <h2 className="t-display-md">{side.title}</h2>
            <ul className={n === 0 ? "mt-8 border-t border-line text-porcelain/85" : "mt-8 border-t border-midnight/25 text-midnight/80"}>
              {side.items.map((item) => (
                <li key={item} className={n === 0 ? "border-b border-line py-4" : "border-b border-midnight/25 py-4"}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section id="enquiry" className="bg-porcelain py-20 text-midnight lg:py-32">
        <Container className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="t-display-lg max-w-[10ch]">Tell us who you need.</h2>
            <p className="mt-8 max-w-[34ch] text-midnight/75">Only four answers are required. We can reply with more than a question if you also tell us:</p>
            <ul className="mt-5 max-w-[36ch] border-t border-midnight/25">
              {include.map((item) => (
                <li key={item} className="border-b border-midnight/25 py-3.5 text-[15px] leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative lg:col-span-7 lg:col-start-6">
            <EnquiryForm />
          </div>
        </Container>
      </section>

      <section className="faq bg-graphite py-20 lg:py-32">
        <Container className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="t-display-md max-w-[12ch]">Questions employers ask.</h2>
            <TextLink href="/recruitment-policy" className="mt-6">
              Recruitment policy
            </TextLink>
          </div>
          <FaqList items={questions} className="lg:col-span-8" />
        </Container>
      </section>
    </>
  );
}
