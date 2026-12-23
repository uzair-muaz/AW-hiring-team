import type { Metadata } from "next";
import { EnquiryForm } from "@/components/employers/EnquiryForm";
import { FaqList } from "@/components/sections/Faq";
import { Button, Container, Eyebrow, Photo } from "@/components/ui";
import { images } from "@/lib/images";
import { employerPoints, faqs, industries, originCountries, responsibilities, screening, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "For employers",
  description: `How ${site.name} recruits African talent for employers in the United Arab Emirates, and how to send us your requirements.`,
  alternates: { canonical: "/employers" },
};

const questions = faqs.find((group) => group.audience === "Employers")?.items ?? [];

/** The employer's own page: what AW-TEAM recruits, how it screens, who does what, and the enquiry form. */
export default function EmployersPage() {
  return (
    <>
      <section className="bg-midnight">
        <Container className="grid items-end gap-x-10 gap-y-12 pb-16 pt-36 lg:grid-cols-12 lg:pb-24 lg:pt-44">
          <div className="lg:col-span-6">
            <Eyebrow>For employers</Eyebrow>
            <h1 className="t-display-lg mt-8 max-w-[13ch]">Build a workforce with the right people.</h1>
            <p className="t-lead mt-8 max-w-[48ch] text-stone">
              {site.name} recruits skilled and operational staff from African countries for employers in the United Arab Emirates. Tell us who you need, meet the
              people we put forward, and choose.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <Button href="#enquiry">Send Your Requirements</Button>
              <Button href="#how-we-screen" variant="outline" arrow={false}>
                How We Screen
              </Button>
            </div>
          </div>
          <Photo image={images.employers} priority sizes="(min-width: 1024px) 46vw, 100vw" className="aspect-[3/2] lg:col-span-6" />
        </Container>
      </section>

      <section className="bg-charcoal py-20 lg:py-32">
        <Container className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="t-display-md max-w-[12ch]">Roles we recruit for.</h2>
            <p className="mt-6 max-w-[38ch] text-stone">Six sectors, from first jobs to supervisors.</p>
          </div>
          <dl className="grid gap-x-10 border-t border-line sm:grid-cols-2 lg:col-span-8">
            {industries.map((industry) => (
              <div key={industry.key} className="border-b border-line py-6">
                <dt className="t-display-sm">{industry.title}</dt>
                <dd className="mt-2 max-w-[40ch] text-[15px] leading-relaxed text-stone">{industry.description}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="bg-midnight py-20 lg:py-28">
        <Container className="grid gap-x-10 gap-y-8 lg:grid-cols-12 lg:items-baseline">
          <h2 className="t-display-md lg:col-span-4">Where candidates come from.</h2>
          <p className="font-display text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.25] text-champagne lg:col-span-8">{originCountries.join(", ")}.</p>
        </Container>
      </section>

      <section id="how-we-screen" className="bg-porcelain py-20 text-midnight lg:py-32">
        <Container>
          <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
            <h2 className="t-display-md max-w-[14ch] lg:col-span-4">How we screen.</h2>
            <ol className="border-t border-midnight/20 lg:col-span-8">
              {screening.map((step, n) => (
                <li key={step.title} className="grid gap-x-8 gap-y-2 border-b border-midnight/20 py-7 sm:grid-cols-[3.5rem_15rem_1fr]">
                  <span className="font-display text-[26px] leading-none text-champagne-ink">{String(n + 1).padStart(2, "0")}</span>
                  <h3 className="text-[17px] font-semibold leading-snug">{step.title}</h3>
                  <p className="max-w-[48ch] text-[15px] leading-relaxed text-midnight/75">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-20 grid gap-px bg-midnight/20 lg:mt-28 lg:grid-cols-2">
            {responsibilities.map((side) => (
              <div key={side.title} className="bg-porcelain py-8 lg:p-12 lg:first:pl-0 lg:last:pr-0">
                <h2 className="t-display-sm">{side.title}</h2>
                <ul className="mt-6 space-y-3">
                  {side.items.map((item) => (
                    <li key={item} className="relative max-w-[46ch] pl-6 text-[15.5px] leading-relaxed text-midnight/80 before:absolute before:left-0 before:top-[0.8em] before:h-px before:w-2.5 before:bg-champagne-ink">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section id="enquiry" className="border-t border-midnight/20 bg-porcelain py-20 text-midnight lg:py-32">
        <Container className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="t-display-lg max-w-[10ch]">Tell us who you need.</h2>
            <ol className="mt-10 max-w-[34ch] space-y-5">
              {employerPoints.map((point) => (
                <li key={point.title}>
                  <p className="font-semibold">{point.title}</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-midnight/75">{point.description}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="relative lg:col-span-7 lg:col-start-6">
            <EnquiryForm />
          </div>
        </Container>
      </section>

      <section className="faq bg-graphite py-20 lg:py-32">
        <Container className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <h2 className="t-display-md lg:col-span-4">Questions employers ask.</h2>
          <FaqList items={questions} className="lg:col-span-8" />
        </Container>
      </section>
    </>
  );
}
