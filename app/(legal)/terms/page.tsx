import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument, type LegalSection } from "@/components/legal/LegalDocument";
import { business } from "@/lib/business";
import { contact, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `The rules for using the ${site.name} website and candidate portal.`,
};

const mail = <a href={`mailto:${contact.email}`}>{contact.email}</a>;

/** DRAFT, for a lawyer to review. The facts come from lib/business.ts. */
const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <>
        <p>
          These terms are the agreement between you and {business.legalName}, trading as {site.fullName} (“
          {site.name}”, “we”, “us”), for your use of this website and the candidate portal. By creating an account you accept them.
        </p>
        <p>
          How we handle your information is set out in the <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </>
    ),
  },
  {
    id: "service",
    title: "What the portal is",
    body: (
      <>
        <p>
          The portal is where you create a profile, browse the roles we publish, apply for them and follow each application. We are a
          recruitment agency: we introduce candidates to employers. We are not the employer for the roles listed.
        </p>
        <p>
          We recruit under licence {business.licenceNumber}, issued by {business.licenceIssuer}.
        </p>
      </>
    ),
  },
  {
    id: "no-guarantee",
    title: "No guarantee of work",
    body: (
      <>
        <p>
          <strong>Registering or applying does not guarantee a job.</strong> It does not guarantee an interview, an offer, a visa or a
          placement either.
        </p>
        <ul>
          <li>Employers decide who they interview and who they hire.</li>
          <li>Visas, permits and other immigration decisions are made by the authorities of the country concerned, not by us.</li>
          <li>A status shown in the portal, including “offered”, is information about your application. It is not a contract of employment.</li>
        </ul>
        <p>Any job offer is made by the employer and comes with the employer’s own terms. Read them before you accept.</p>
      </>
    ),
  },
  {
    id: "fees",
    title: "Fees",
    body: (
      <>
        <p>
          <strong>Candidates never pay us.</strong> Creating an account, browsing roles, applying, being interviewed and being hired are all free
          of charge. The employer pays for our work.
        </p>
        <p>
          The <Link href="/recruitment-policy#costs">Recruitment Policy</Link> explains this in full, and says who pays for visas, medical tests and
          travel.
        </p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <>
        <ul>
          <li>Register with your own name and an email address you can read.</li>
          <li>Keep one account, and keep it for yourself. Do not share your password.</li>
          <li>Tell us straight away at {mail} if you think someone else has used your account.</li>
          <li>You must be at least {business.policy.minimumAge} years old to register.</li>
        </ul>
        <p>You are responsible for what is done through your account.</p>
      </>
    ),
  },
  {
    id: "your-information",
    title: "What you tell us",
    body: (
      <>
        <p>
          Employers rely on what is in your profile and your applications. You confirm that it is true, that it is your own, and that any
          photo you add is a photo of you.
        </p>
        <p>
          You allow us to use what you add to handle your applications and to put you forward to the employers whose roles you apply for.
          You can change or remove it at any time from your profile.
        </p>
      </>
    ),
  },
  {
    id: "applications",
    title: "Applications",
    body: (
      <>
        <ul>
          <li>You can apply once for each role. If you withdraw, you can apply again while the role is still open.</li>
          <li>You can withdraw an application until it reaches a final decision.</li>
          <li>Some roles ask questions. Your answers are part of the application and are seen by our recruiters.</li>
          <li>A role can stop taking applications at any time, including before its closing date.</li>
        </ul>
      </>
    ),
  },
  {
    id: "listings",
    title: "Role listings",
    body: (
      <p>
        We take care to describe each role accurately. The pay, hours, location and start date shown come from the employer and can change
        before an offer is made. The terms that count are the ones in the employer’s written offer.
      </p>
    ),
  },
  {
    id: "acceptable-use",
    title: "Using the portal fairly",
    body: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>give false or misleading information, or pretend to be someone else;</li>
          <li>apply on behalf of another person, or let another person use your account;</li>
          <li>collect information from the portal with scripts, bots or other automated tools;</li>
          <li>try to reach accounts, applications or files that are not yours;</li>
          <li>upload anything unlawful, offensive or harmful;</li>
          <li>interfere with the portal or try to get around its security.</li>
        </ul>
      </>
    ),
  },
  {
    id: "employers",
    title: "Employers",
    body: (
      <p>
        Employers who want to hire through {site.name} should write to {mail}. Recruitment services for employers are provided under a
        separate written agreement, not under these terms.
      </p>
    ),
  },
  {
    id: "closing",
    title: "Suspending and closing accounts",
    body: (
      <>
        <p>You can ask us to close your account at any time by writing to {mail}.</p>
        <p>
          We may suspend or close an account that breaks these terms, for example one that contains false information. Where we can, we will
          tell you why.
        </p>
      </>
    ),
  },
  {
    id: "content",
    title: "Our content",
    body: (
      <p>
        The text, design and software of this site belong to us or to those who license them to us. You may use the site to look for work and
        to apply. You may not copy or republish it without our written permission. What you add to your profile stays yours.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Availability and liability",
    body: (
      <>
        <p>
          We work to keep the portal available and accurate, but we do not promise that it will always be online or free of mistakes. It may
          be changed or taken offline for maintenance.
        </p>
        <p>
          We are not responsible for the decisions of employers or of the authorities, or for a loss caused by the portal being unavailable.
          Nothing in these terms limits a responsibility that the law does not let us limit.
        </p>
      </>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of {business.policy.governingLaw}, and its courts hear any dispute about them. This does not take away
        rights that the law of your own country gives you.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        When these terms change, the date at the top of the page changes with it. If you keep using the portal after a change, the new terms
        apply to you.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: <p>Questions about these terms: {mail}.</p>,
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms & Conditions"
      lead="The rules for using this website and the candidate portal: what the portal does, what it does not promise, and what we ask of you."
      sections={sections}
    />
  );
}
