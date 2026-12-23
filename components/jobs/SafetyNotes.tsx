import { contact, offerChecks } from "@/lib/site";

/** How to tell a genuine offer from a false one. Shown beside every public role. */
export function SafetyNotes() {
  return (
    <section aria-labelledby="safety-title" className="border-l-2 border-champagne-ink bg-white px-6 py-6">
      <h2 id="safety-title" className="text-[16px] font-semibold text-midnight">
        Before you accept any offer
      </h2>
      <ul className="mt-3 space-y-2 text-[14px] leading-relaxed text-midnight/75">
        {offerChecks.map((check) => (
          <li key={check.title}>{check.short}</li>
        ))}
      </ul>
      <p className="mt-4 text-[14px] leading-relaxed text-midnight/75">
        Something does not look right?{" "}
        <a href={`mailto:${contact.email}?subject=Suspicious%20job%20offer`} className="font-semibold text-midnight underline decoration-champagne-ink underline-offset-4 hover:decoration-2">
          Report it to us
        </a>
        .
      </p>
    </section>
  );
}
