import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument, type LegalSection } from "@/components/legal/LegalDocument";
import { business } from "@/lib/business";
import { contact, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `What ${site.name} collects when you use the site and the candidate portal, why, and the choices you have.`,
};

const mail = <a href={`mailto:${contact.email}`}>{contact.email}</a>;

/**
 * DRAFT. Every statement below describes what this application does today (see lib/db/schema.ts
 * and lib/auth). When the product changes, change this page with it.
 */
const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <p>
          {site.fullName} (“{site.name}”, “we”, “us”) runs this website and the candidate portal. We connect people looking for work with
          employers, and this policy explains what we do with the information you give us along the way.
        </p>
        <p>
          The company responsible for your information is {business.legalName}, {business.address}.
          You can reach us at {mail}.
        </p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect",
    body: (
      <>
        <p>We collect only what you give us and what the portal records as you use it.</p>
        <ul>
          <li>
            <strong>Your account.</strong> Your name, your email address and your password. The password is stored as a one-way hash, so
            nobody here can read it. If you sign in with Google, we receive your name, your email address and Google’s identifier for your
            account. We never see your Google password.
          </li>
          <li>
            <strong>Your profile.</strong> What you choose to add: phone number, where you live, a headline, a description of your experience,
            skills, languages, years of experience, the kinds of work, shifts and pay you are looking for, and a photo.
          </li>
          <li>
            <strong>Your applications.</strong> The roles you apply for, your answers to the employer’s questions, the phone number and shifts
            you give, any note you add, each change of status, and your interview: its time and place, and your reply.
          </li>
          <li>
            <strong>Your activity in the portal.</strong> The roles you open, the searches you run, the roles you save and the job alerts you
            set up.
          </li>
          <li>
            <strong>Notes from our recruiters.</strong> A recruiter handling your application may add working notes to it.
          </li>
          <li>
            <strong>Employer enquiries.</strong> If you write to us as an employer, the company, name, email address and other details you
            put in the form. Our recruiters see them, and we use them to answer you.
          </li>
          <li>
            <strong>Reports of false offers.</strong> If you report an offer, what you tell us about it. Your name and contact details are
            optional. Our recruiters see the report and use it to look into the offer.
          </li>
          <li>
            <strong>Technical information.</strong> Your network address is used for up to an hour to limit repeated attempts to sign in,
            register, reset a password or send a form. It is
            not saved to your account. The company that hosts the site also logs each visit, including the network address, for a short time, to
            keep the service running and secure.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use-it",
    title: "How we use it",
    body: (
      <>
        <ul>
          <li>To create your account and keep it secure.</li>
          <li>To handle your applications and tell you when their status changes.</li>
          <li>To put you forward to the employer offering a role you applied for.</li>
          <li>
            To suggest roles. Suggestions follow simple rules: the kinds of work and shifts you chose, and roles similar to those you opened
            recently.
          </li>
          <li>To send the notifications and job alerts you see inside the portal.</li>
          <li>To answer you when you write to us.</li>
        </ul>
        <p>
          People, not software, decide who is put forward and who is hired. The portal makes no automated decision about whether you get a
          role.
        </p>
        <p>
          We use your information because you ask us to help you find work, and with the consent you give when you create an account and when
          you apply. You can take that consent back at any time by writing to {mail}. We then stop, except where the law requires us to keep a record.
        </p>
      </>
    ),
  },
  {
    id: "who-sees-it",
    title: "Who sees it",
    body: (
      <>
        <ul>
          <li>
            <strong>Our recruiters</strong> see your profile and your applications, including your photo if you added one.
          </li>
          <li>
            <strong>Employers</strong> do not have access to the portal. One receives your details only if you applied for its role and our
            recruiters put you forward. It then gets your name, experience, skills and languages, and your answers for that role. It gets your
            phone number and email address only when it wants to interview you or make you an offer. We do not pass on your photo or our
            recruiters’ notes.
          </li>
          <li>
            <strong>Service providers</strong> that run the portal for us:{" "}
            {business.policy.providers.map((provider) => `${provider.name}, which ${provider.does}`).join("; ")}.
          </li>
          <li>
            <strong>Google</strong>, only if you choose to sign in with Google, and only to confirm who you are.
          </li>
          <li>
            <strong>Authorities</strong>, where the law requires it.
          </li>
        </ul>
        <p>Other candidates never see your profile, your photo or your applications. We do not sell your information.</p>
      </>
    ),
  },
  {
    id: "other-countries",
    title: "Information sent to other countries",
    body: (
      <>
        <p>
          Our work is international by nature. When you apply for a role, your application goes to an employer in the country where that role
          is based, which will usually be a different country from the one you live in. Every role states its location before you apply.
        </p>
        <p>
          The portal and its database are hosted in {business.policy.dataCountry}. Information is encrypted on its way between you, the portal and
          the database.
        </p>
      </>
    ),
  },
  {
    id: "how-long",
    title: "How long we keep it",
    body: (
      <>
        <p>
          We keep your account and its contents for as long as the account is open. You can ask us to close it at any time.
        </p>
        <p>
          After that we delete your profile. We keep a record of your applications for {business.policy.keepRecordsFor}, in case there is a question
          or a dispute about one, and then delete it too, unless the law requires us to keep it longer.
        </p>
      </>
    ),
  },
  {
    id: "your-choices",
    title: "Your choices",
    body: (
      <>
        <p>Inside the portal you can, at any time:</p>
        <ul>
          <li>change or clear anything on your profile, and replace or remove your photo;</li>
          <li>change your password;</li>
          <li>withdraw an application that has not yet reached a final decision;</li>
          <li>remove saved roles and delete job alerts.</li>
        </ul>
        <p>
          You can also write to {mail} to ask for a copy of the information we hold about you, to have it corrected, or to have your account
          and its contents deleted. Depending on where you live, the law may give you further rights. We will answer every request.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <>
        <p>This site uses only the cookies it needs to sign you in. There are no advertising cookies and no analytics cookies.</p>
        <ul>
          <li>
            <strong>ha_session</strong> keeps you signed in. It lasts seven days, or until you sign out, and cannot be read by scripts in the
            page.
          </li>
          <li>
            <strong>ha_google_state</strong> and <strong>ha_google_next</strong> are set only while you sign in with Google. They protect that
            sign-in and expire after ten minutes.
          </li>
        </ul>
        <p>Because these cookies are essential, the site does not show a cookie banner. If that changes, this page will say so first.</p>
      </>
    ),
  },
  {
    id: "security",
    title: "How we protect it",
    body: (
      <>
        <ul>
          <li>Passwords are stored only as one-way hashes.</li>
          <li>Only our recruiters can open candidates’ applications, and each candidate can open only their own.</li>
          <li>Profile photos are not public files. They are shown only to you and to our recruiters, after sign-in.</li>
          <li>Repeated failed sign-in attempts are slowed down.</li>
        </ul>
        <p>
          No system is perfectly secure. If you think someone else has used your account, change your password and write to {mail}.
        </p>
      </>
    ),
  },
  {
    id: "age",
    title: "Age",
    body: (
      <p>
        The portal is for adults looking for work.{" "}
        You must be at least {business.policy.minimumAge} years old to register.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        When this policy changes, the date at the top of the page changes with it. Please read it again from time to time.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        Questions about this policy or about your information: {mail}. The rules for using the portal are in the{" "}
        <Link href="/terms">Terms &amp; Conditions</Link>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      lead="What we collect when you use this site and the candidate portal, why we collect it, who sees it, and the choices you have."
      sections={sections}
    />
  );
}
