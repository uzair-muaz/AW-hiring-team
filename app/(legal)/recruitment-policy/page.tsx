import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument, type LegalSection } from "@/components/legal/LegalDocument";
import { business } from "@/lib/business";
import { contact, markets, originCountries, portal, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Recruitment Policy",
  description: `How ${site.name} recruits: costs, employers, selection, offers and visas.`,
};

const mail = <a href={`mailto:${contact.email}`}>{contact.email}</a>;
const current = markets.filter((market) => market.status === "current").map((market) => market.country);

/** DRAFT, for the business and a lawyer to confirm. Recruiters have to work the way this page says. */
const sections: LegalSection[] = [
  {
    id: "scope",
    title: "Where and for whom we recruit",
    body: (
      <>
        <p>
          We recruit people in {originCountries.slice(0, -1).join(", ")} and {originCountries.at(-1)} for employers in the {current.join(", ")}. We are a
          recruitment agency. The employer, not {site.name}, employs you.
        </p>
        <p>
          The company behind {site.name} is {business.legalName}. It recruits under licence {business.licenceNumber}, issued by {business.licenceIssuer}.
        </p>
      </>
    ),
  },
  {
    id: "costs",
    title: "What it costs a candidate",
    body: (
      <>
        <p>
          <strong>Candidates never pay us.</strong> Not to register, not to apply, not for an interview, and not after being selected. The employer
          pays for our work.
        </p>
        <p>
          The law in the United Arab Emirates says the same to employers: they may not charge a worker for the costs of recruitment, directly or
          indirectly (Federal Decree-Law No. 33 of 2021, Article 6).
        </p>
        <p>A personal document, such as a passport, is paid for at the office that issues it, never to us.</p>
        <p>If anyone asks you for money in our name, do not pay. Write to {mail}.</p>
      </>
    ),
  },
  {
    id: "jobs",
    title: "The jobs we publish",
    body: (
      <>
        <ul>
          <li>Before we publish a role, the employer shows us its trade licence and confirms the work, the pay and the place in writing.</li>
          <li>A role shows the details the employer has confirmed to us. What is not confirmed is marked as not confirmed, or left out.</li>
          <li>A role stops taking applications on its closing date, or when it is filled or withdrawn.</li>
          <li>
            Every role we publish is on the <Link href={portal.jobs}>jobs page</Link> and has a reference. If someone offers you a job in our name,{" "}
            <Link href={portal.checkOffer}>look up the reference</Link> first.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "selection",
    title: "How people are selected",
    body: (
      <>
        <ul>
          <li>Our recruiters read your profile and your answers. People decide, not software.</li>
          <li>We put forward candidates who fit what the employer asked for. The employer decides who is hired.</li>
          <li>Your account shows the stage of each application, and says so when the answer is no.</li>
        </ul>
        <p>Applying does not guarantee an interview, an offer or a visa.</p>
      </>
    ),
  },
  {
    id: "offers",
    title: "Offers, visas and travel",
    body: (
      <>
        <p>
          An offer comes from the employer in writing, with its own terms. Read it before you accept, and ask about anything that is missing. Visas and permits
          are decided by the authorities.
        </p>
        <p>
          The employer arranges and pays for the work permit, the residence visa and the medical test. Travel and accommodation depend on the
          role: the job page says whether each is provided, not provided or not confirmed yet. If it is not confirmed, ask before you accept.
        </p>
        <p>
          If the job turns out to be different from the written offer, write to us. We take it up with the employer. You can also complain to the
          Ministry of Human Resources and Emiratisation in the United Arab Emirates.
        </p>
      </>
    ),
  },
  {
    id: "information",
    title: "Your information",
    body: (
      <p>
        An employer receives your details only if you applied for its role and we put you forward. You do not upload identity documents to this site. The{" "}
        <Link href="/privacy">Privacy Policy</Link> explains what we keep and who sees it.
      </p>
    ),
  },
  {
    id: "problems",
    title: "If something goes wrong",
    body: (
      <>
        <p>
          If an offer looks false, or someone asks you for money in our name, <Link href={`${portal.checkOffer}#report`}>report it here</Link>. If you were
          treated unfairly, write to {mail}.
        </p>
        <p>
          Our recruitment team answers within {business.policy.complaintReply}. If the answer does not settle it, you can turn to the Ministry of
          Human Resources and Emiratisation in the United Arab Emirates, or to the labour authority in your own country.
        </p>
      </>
    ),
  },
];

export default function RecruitmentPolicyPage() {
  return (
    <LegalDocument
      title="Recruitment Policy"
      lead="How we recruit, what it costs, who decides, and what we do not promise."
      sections={sections}
    />
  );
}
