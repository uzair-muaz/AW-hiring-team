import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { Container, SocialIcon, Wordmark } from "@/components/ui";
import { contact, legalLinks, licenceNote, navLinks, portal, site, socials } from "@/lib/site";

const linkClass = "link-draw inline-flex min-h-11 items-center text-[15px] text-ivory/75 transition-colors duration-200 hover:text-ivory";

function Column({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <h3 className="text-[12px] font-semibold uppercase tracking-[0.2em] text-gold">{title}</h3>
      <ul className="mt-4 flex flex-col">{children}</ul>
    </div>
  );
}

/** Site footer and contact block. Contact, social, legal and licence entries are placeholders in lib/site.ts. */
export function Footer() {
  return (
    <footer id="contact" className="bg-charcoal text-ivory">
      <Container className="pb-10 pt-20 lg:pt-28">
        <div className="grid gap-12 border-b border-ivory/10 pb-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Wordmark size="xl" className="text-[clamp(3.25rem,5.4vw,5rem)]" />
            <p className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <span className="text-[12px] font-semibold uppercase leading-none tracking-[0.24em] text-ivory/75">{site.descriptor}</span>
              <span aria-hidden="true" className="hidden size-[6px] rotate-45 bg-gold sm:block" />
              <span className="font-display text-[22px] italic leading-none text-gold">{site.slogan}</span>
            </p>
            <p className="mt-8 max-w-[42ch] text-[17px] leading-relaxed text-ivory/70">
              A people-first international recruitment company connecting East African talent with meaningful employment
              opportunities across the Middle East and beyond.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-[1fr_1fr_1fr_auto] lg:col-span-7">
            <Column title="Company">
              {navLinks.slice(0, 5).map((link) => (
                <li key={link.href}>
                  <a href={link.href} className={linkClass}>
                    {link.label}
                  </a>
                </li>
              ))}
            </Column>
            <Column title="Candidates">
              <li>
                <Link href={portal.register} className={linkClass}>
                  Find opportunities
                </Link>
              </li>
              <li>
                <Link href={portal.signIn} className={linkClass}>
                  Portal sign in
                </Link>
              </li>
              <li>
                <a href="#process" className={linkClass}>
                  How it works
                </a>
              </li>
            </Column>
            <Column title="Employers">
              <li>
                <a href="#employers" className={linkClass}>
                  Hire talent
                </a>
              </li>
              <li>
                <a href="#industries" className={linkClass}>
                  Industries
                </a>
              </li>
              <li>
                <a href={`mailto:${contact.email}?subject=Partnership%20enquiry`} className={linkClass}>
                  Partner with us
                </a>
              </li>
            </Column>
            <Column title="Contact" className="col-span-2 sm:col-span-1">
              <li>
                <a href={`mailto:${contact.email}`} className={`${linkClass} gap-2.5 whitespace-nowrap`}>
                  <Mail aria-hidden="true" className="size-4 shrink-0 text-gold" strokeWidth={1.5} />
                  {contact.email}
                </a>
              </li>
              <li>
                <a href={contact.phoneHref} className={`${linkClass} gap-2.5`}>
                  <Phone aria-hidden="true" className="size-4 shrink-0 text-gold" strokeWidth={1.5} />
                  {contact.phoneDisplay}
                </a>
              </li>
            </Column>
          </div>
        </div>

        <div className="flex flex-col gap-8 pt-8 lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex items-center gap-2" aria-label="Social media">
            {socials.map((social) => (
              <li key={social.name}>
                <a
                  href={social.href}
                  aria-label={social.label}
                  className="grid size-11 place-items-center border border-ivory/15 text-ivory/75 transition-[color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-gold hover:text-gold active:scale-95"
                >
                  <SocialIcon name={social.name} className="size-4" />
                </a>
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap gap-x-8">
            {legalLinks.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="link-draw inline-flex min-h-11 items-center text-[13px] text-ivory/60 transition-colors duration-200 hover:text-ivory">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-col gap-2 text-[13px] text-ivory/50 sm:flex-row sm:justify-between">
          <p>
            © {site.year} {site.name}. All rights reserved.
          </p>
          <p>{licenceNote}</p>
        </div>
      </Container>
    </footer>
  );
}
