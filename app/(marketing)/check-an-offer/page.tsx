import type { Metadata } from "next";
import { OfferCheck } from "@/components/offers/OfferCheck";
import { ReportForm } from "@/components/offers/ReportForm";
import { Container, Photo } from "@/components/ui";
import { images } from "@/lib/images";
import { afterPaying, contact, site, warningSigns } from "@/lib/site";

export const metadata: Metadata = {
  title: "Check an offer",
  description: `Were you offered a job in the name of ${site.name}? Look up the reference, learn the signs of a false offer, and report one to us.`,
  alternates: { canonical: "/check-an-offer" },
};

/** Where a candidate finds out whether an offer in AW-TEAM's name is real, and reports one that is not. */
export default function CheckAnOfferPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-midnight">
        <Container className="pb-6 pt-28 lg:pb-32 lg:pt-52">
          <h1 className="t-display-lg max-w-[16ch]">Were you offered a job in our name?</h1>
          <p className="t-lead mt-5 max-w-[54ch] text-stone lg:mt-7 lg:max-w-[40ch]">
            Check it before you pay, travel or send a document. We never ask a candidate for money, at any stage.
          </p>
        </Container>
        {/* Under the text on phones; on desktop it starts below the navigation and its dark wall fades into the ground. */}
        <Photo
          image={images.checkOffer}
          priority
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="fade-top fade-side-lg aspect-[2/1] lg:absolute lg:bottom-0 lg:right-0 lg:top-14 lg:-z-10 lg:aspect-[3/2]"
          imageClassName="object-[50%_22%] lg:object-center"
        />
      </section>

      <section className="bg-porcelain py-14 text-midnight lg:py-24">
        <Container className="grid gap-x-10 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="t-display-md">Look up the reference.</h2>
            <p className="mt-5 max-w-[42ch] text-midnight/75">
              Every role we publish has one, on its page here and in your account once you have applied. Ask the person who wrote to you for it.
            </p>
          </div>
          <div className="lg:col-span-7">
            <OfferCheck />
          </div>
        </Container>
      </section>

      <section className="bg-charcoal py-16 lg:py-28">
        <Container>
          <h2 className="t-display-lg max-w-[16ch]">Signs of a false offer.</h2>
          <ul className="mt-10 grid gap-x-10 border-t border-line sm:grid-cols-2 lg:mt-14">
            {warningSigns.map((sign) => (
              <li key={sign.title} className="border-b border-line py-7">
                <h3 className="t-display-sm">{sign.title}</h3>
                <p className="mt-2.5 max-w-[46ch] text-stone">{sign.description}</p>
              </li>
            ))}
          </ul>
          <div className="mt-14 grid gap-x-10 gap-y-6 lg:mt-20 lg:grid-cols-12">
            <h2 className="t-display-md max-w-[14ch] lg:col-span-5">If you have already paid.</h2>
            <ol className="border-t border-champagne lg:col-span-7">
              {afterPaying.map((step, n) => (
                <li key={step} className="grid grid-cols-[2rem_1fr] gap-x-3 border-b border-line py-4">
                  <span className="font-display text-[1.375rem] lining-nums leading-snug text-champagne">{n + 1}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section id="report" className="bg-porcelain py-16 text-midnight lg:py-28">
        <Container className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="t-display-lg max-w-[10ch]">Report an offer.</h2>
            <p className="mt-6 max-w-[36ch] text-midnight/75">
              Two answers are enough. You do not have to give your name. If you want an answer, tell us how to reach you.
            </p>
            <p className="mt-6 max-w-[36ch] text-midnight/75">
              Send screenshots to{" "}
              <a href={`mailto:${contact.email}?subject=Suspicious%20job%20offer`} className="font-semibold text-midnight underline decoration-champagne-ink underline-offset-4">
                {contact.email}
              </a>
              .
            </p>
          </div>
          <div className="relative lg:col-span-7 lg:col-start-6">
            <ReportForm />
          </div>
        </Container>
      </section>
    </>
  );
}
