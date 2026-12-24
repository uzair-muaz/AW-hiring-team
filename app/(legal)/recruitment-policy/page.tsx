import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument, Tbc, type LegalSection } from "@/components/legal/LegalDocument";
import { contact, legal, markets, originCountries, portal, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Recruitment Policy",
  description: `How ${site.name} recruits: costs, employers, selection, offers and visas, and what the business still has to confirm.`,
};

const mail = <a href={`mailto:${contact.email}`}>{contact.email}</a>;
const current = markets.filter((market) => market.status === "current").map((market) => market.country);

/** DRAFT. States only what the site and the portal do today; every decision the business still owes is marked. */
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
          The company behind {site.name} is {legal.entity ?? <Tbc>registered company name</Tbc>}. <Tbc>recruitment licence or registration, its number and who issued it</Tbc>.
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
          <strong>Creating an account, reading roles and applying are free.</strong>
        </p>
        <p>
          <Tbc>whether a candidate ever pays anything after being selected, for what, how much, and when</Tbc>.
        </p>
        <p>Until this is settled, do not pay anyone on our behalf without a written answer from {mail}.</p>
      </>
    ),
  },
  {
    id: "jobs",
    title: "The jobs we publish",
    body: (
      <>
        <ul>
          <li>A role shows the details the employer has confirmed to us. What is not confirmed is left out.</li>
          <li>A role stops taking applications on its closing date, or when it is filled or withdrawn.</li>
          <li>
            Every role we publish is on the <Link href={portal.jobs}>jobs page</Link>. If someone offers you a job in our name and it is not there, ask us first.
          </li>
        </ul>
        <p>
          <Tbc>how an employer and a vacancy are checked before a role is published</Tbc>.
        </p>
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
          <Tbc>who arranges and pays for the visa, medical checks, travel and accommodation, and what {site.name} does if the job differs from the offer</Tbc>.
        </p>
      </>
    ),
  },
  {
    id: "information",
    title: "Your information",
    body: (
      <p>
        An employer receives your details only for a role you applied for. You do not upload identity documents to this site. The{" "}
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
          Write to {mail} if an offer looks false, if someone asks you for money in our name, or if you were treated unfairly.
        </p>
        <p>
          <Tbc>who handles complaints, how quickly they answer, and the authority a candidate can turn to</Tbc>.
        </p>
      </>
    ),
  },
];

export default function RecruitmentPolicyPage() {
  return (
    <LegalDocument
      title="Recruitment Policy"
      lead="How we recruit, what it costs, who decides, and what we do not promise. Points the business has not settled yet are marked."
      sections={sections}
    />
  );
}
