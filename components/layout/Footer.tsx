import Link from "next/link";
import { Container, SocialIcon, Wordmark } from "@/components/ui";
import { contact, legalLinks, licenceNote, portal, site, socials } from "@/lib/site";

const linkClass = "link-draw inline-flex min-h-11 items-center text-[15px] text-stone transition-colors duration-200 hover:text-porcelain";

type FooterLink = { label: string; href: string };

const columns: Array<{ title: string; links: FooterLink[] }> = [
  {
    title: "About",
    links: [
      { label: "About AW", href: "#about" },
      { label: "Where we connect", href: "#network" },
      { label: "Industries", href: "#industries" },
      { label: "Responsible recruitment", href: "#responsible" },
    ],
  },
  {
    title: "Find Jobs",
    links: [
      { label: "Opportunities", href: "#opportunities" },
      { label: "Your journey", href: "#journey" },
      { label: "Create your profile", href: portal.register },
      { label: "Portal sign in", href: portal.signIn },
    ],
  },
  {
    title: "Employers",
    links: [
      { label: "Hire talent", href: "#employers" },
      { label: "Common questions", href: "#faq" },
      { label: "Make an enquiry", href: `mailto:${contact.email}?subject=Employer%20enquiry` },
    ],
  },
];

function FooterAnchor({ link }: { link: FooterLink }) {
  return link.href.startsWith("/") ? (
    <Link href={link.href} className={linkClass}>
      {link.label}
    </Link>
  ) : (
    <a href={link.href} className={linkClass}>
      {link.label}
    </a>
  );
}

/**
 * Site footer and contact block: the enquiry route for employers and candidates alike.
 * Contact, social, legal and licence entries are placeholders in lib/site.ts.
 */
export function Footer() {
  return (
    <footer id="contact" className="border-t border-line bg-midnight text-porcelain">
      <Container className="pb-10 pt-20 lg:pt-28">
        <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="t-label text-champagne">Contact</p>
            <p className="t-display-lg mt-8 max-w-[13ch]">Start a conversation with AW.</p>
          </div>
          <dl className="border-t border-line lg:col-span-5 lg:col-start-8 lg:self-end">
            <div className="flex flex-col gap-1 border-b border-line py-5 sm:flex-row sm:items-baseline sm:justify-between">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone">Email</dt>
              <dd>
                <a href={`mailto:${contact.email}`} className="link-draw inline-flex min-h-11 items-center font-display text-[24px] font-medium leading-none sm:text-[26px]">
                  {contact.email}
                </a>
              </dd>
            </div>
            <div className="flex flex-col gap-1 border-b border-line py-5 sm:flex-row sm:items-baseline sm:justify-between">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone">Phone</dt>
              <dd>
                <a href={contact.phoneHref} className="link-draw inline-flex min-h-11 items-center font-display text-[24px] font-medium leading-none sm:text-[26px]">
                  {contact.phoneDisplay}
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-20 grid gap-x-10 gap-y-14 border-t border-line pt-14 lg:mt-28 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Wordmark size="xl" className="text-[clamp(3.25rem,5vw,4.5rem)]" />
            <p className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <span className="text-[11px] font-semibold uppercase leading-none tracking-[0.24em] text-stone">{site.descriptor}</span>
              <span aria-hidden="true" className="hidden h-px w-6 bg-line sm:block" />
              <span className="font-display text-[22px] leading-none text-champagne">{site.slogan}</span>
            </p>
            <p className="mt-7 max-w-[40ch] text-[15px] leading-relaxed text-stone">{site.description}</p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-porcelain">{column.title}</h3>
                <ul className="mt-4 flex flex-col">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <FooterAnchor link={link} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-8 border-t border-line pt-8 lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex items-center gap-2" aria-label="Social media">
            {socials.map((social) => (
              <li key={social.name}>
                <a
                  href={social.href}
                  aria-label={social.label}
                  className="grid size-11 place-items-center border border-line text-stone transition-[color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-champagne hover:text-champagne active:scale-95"
                >
                  <SocialIcon name={social.name} className="size-4" />
                </a>
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap gap-x-8">
            {legalLinks.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="link-draw inline-flex min-h-11 items-center text-[13px] text-stone transition-colors duration-200 hover:text-porcelain">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-col gap-2 text-[13px] text-stone/80 sm:flex-row sm:justify-between">
          <p>
            © {site.year} {site.name}. All rights reserved.
          </p>
          <p>{licenceNote}</p>
        </div>
      </Container>
    </footer>
  );
}
