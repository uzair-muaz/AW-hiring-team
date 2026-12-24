import { Container, SiteLink, SocialIcon, Wordmark } from "@/components/ui";
import { business } from "@/lib/business";
import { contact, legalLinks, navigation, portal, site, socials, type NavLink } from "@/lib/site";

const linkClass = "link-draw inline-flex min-h-11 items-center text-[15px] text-stone transition-colors duration-200 hover:text-porcelain";

const group = (label: string) => navigation.find((entry) => entry.label === label)?.items ?? [];

const columns: Array<{ title: string; links: NavLink[] }> = [
  {
    title: "About",
    links: [
      { label: `About ${site.name}`, href: "/#about" },
      { label: "Where we recruit", href: "/#network" },
      { label: "Industries", href: "/#industries" },
      { label: "Our commitments", href: "/#responsible" },
    ],
  },
  { title: "Candidates", links: [...group("Candidates"), { label: "Sign in", href: portal.signIn }] },
  { title: "Employers", links: group("Employers") },
  { title: "Policies", links: legalLinks },
];

/** Site footer and contact block. The details in it are in lib/business.ts. */
export function Footer() {
  return (
    <footer id="contact" className="border-t border-line bg-midnight text-porcelain">
      <Container className="pb-10 pt-20 lg:pt-28">
        <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="t-display-lg max-w-[15ch]">
              Start a conversation with <span className="whitespace-nowrap">{site.name}.</span>
            </h2>
          </div>
          <dl className="border-t border-line lg:col-span-5 lg:col-start-8 lg:self-end">
            <div className="flex flex-col gap-1 border-b border-line py-5 sm:flex-row sm:items-baseline sm:justify-between">
              <dt className="text-[15px] text-stone">Email</dt>
              <dd>
                <a href={`mailto:${contact.email}`} className="link-draw inline-flex min-h-11 items-center font-display text-[24px] font-medium lining-nums leading-none sm:text-[26px]">
                  {contact.email}
                </a>
              </dd>
            </div>
            <div className="flex flex-col gap-1 border-b border-line py-5 sm:flex-row sm:items-baseline sm:justify-between">
              <dt className="text-[15px] text-stone">Phone</dt>
              <dd>
                <a href={contact.phoneHref} className="link-draw inline-flex min-h-11 items-center font-display text-[24px] font-medium lining-nums leading-none sm:text-[26px]">
                  {contact.phoneDisplay}
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-20 grid gap-x-10 gap-y-14 border-t border-line pt-14 lg:mt-28 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Wordmark size="xl" className="text-[clamp(3.25rem,4.4vw,4rem)]" />
            <p className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <span className="text-[15px] leading-none text-stone">{site.descriptor}</span>
              <span aria-hidden="true" className="hidden h-px w-6 bg-line sm:block" />
              <span className="font-display text-[22px] leading-none text-champagne">{site.slogan}</span>
            </p>
            <p className="mt-7 max-w-[40ch] text-[15px] leading-relaxed text-stone">{site.description}</p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-4 lg:col-span-7 lg:col-start-6">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-[15px] font-semibold text-porcelain">{column.title}</h3>
                <ul className="mt-3 flex flex-col">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <SiteLink href={link.href} className={linkClass}>
                        {link.label}
                      </SiteLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-8 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1 text-[14px] text-stone">
            <p>
              © {site.year} {site.name}. All rights reserved.
            </p>
            <p>
              {business.legalName}. Recruitment licence {business.licenceNumber}.
            </p>
          </div>
          <ul className="flex items-center gap-2 max-sm:order-first" aria-label="Social media">
            {socials.map((social) => (
              <li key={social.name}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="grid size-11 place-items-center border border-line text-stone transition-[color,border-color] duration-200 hover:border-champagne hover:text-champagne active:scale-95"
                >
                  <SocialIcon name={social.name} className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
