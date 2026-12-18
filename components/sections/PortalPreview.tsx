import Image from "next/image";
import { Bookmark, FileText, Search, UserRound } from "lucide-react";
import { Reveal } from "@/components/animations";
import { Button, Container, Eyebrow, TextLink } from "@/components/ui";
import { images } from "@/lib/images";
import { industries, portal } from "@/lib/site";

/** The areas of the candidate portal, as its own navigation names them. */
const areas = [
  { label: "Profile", icon: UserRound },
  { label: "Saved", icon: Bookmark },
  { label: "Searches", icon: Search },
  { label: "Applications", icon: FileText },
];

/**
 * Illustrative layout of the job portal. The rows are sectors, not vacancies,
 * on purpose: nothing here is a real job listing, and the whole block is
 * hidden from assistive technology behind one description.
 */
function PortalMock() {
  const filters = ["All sectors", ...industries.slice(0, 4).map((industry) => industry.title.split(" ")[0])];
  return (
    <div
      role="img"
      aria-label="Illustrative preview of the job portal: a search bar, sector filters, a list of sectors and a candidate menu with a profile progress bar."
      className="border border-ivory/15 bg-navy-2 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]"
    >
      <div aria-hidden="true">
        <div className="flex items-center justify-between gap-4 border-b border-ivory/10 px-5 py-3.5 lg:px-7">
          <span className="font-display text-[19px] leading-none text-ivory">
            AW <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-mist [font-family:var(--mkt-body)]">Portal</span>
          </span>
          <span className="border border-gold/50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
            Preview
          </span>
        </div>

        <div className="grid gap-5 p-5 md:grid-cols-[1fr_220px] lg:p-7">
          <div>
            <div className="flex h-12 items-center gap-3 border border-ivory/15 bg-navy px-4 text-[14px] text-mist">
              <Search className="size-4 shrink-0" strokeWidth={1.5} />
              Search roles, skills or locations
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {filters.map((filter, i) => (
                <span
                  key={filter}
                  className={`px-3 py-1.5 text-[12px] font-medium ${i === 0 ? "bg-gold text-navy" : "border border-ivory/15 text-ivory/75"}`}
                >
                  {filter}
                </span>
              ))}
            </div>
            <Reveal stagger={0.06} y={14} className="mt-5 flex flex-col gap-2.5">
              {industries.slice(0, 4).map((industry) => (
                <div key={industry.key} className="flex items-center gap-4 border border-ivory/10 bg-navy/60 p-3.5">
                  <span className="relative size-12 shrink-0 overflow-hidden bg-navy">
                    <Image src={images[industry.key].src} alt="" fill sizes="48px" className="photo object-cover" />
                    <span className="photo-grade" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[18px] leading-tight text-ivory">{industry.title}</p>
                    <p className="mt-1 text-[12.5px] leading-snug text-mist">{industry.description}</p>
                  </div>
                  <span className="hidden border border-ivory/20 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory/80 sm:block">
                    Explore
                  </span>
                </div>
              ))}
            </Reveal>
          </div>

          <div className="hidden flex-col border border-ivory/10 bg-navy/60 p-5 md:flex">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">Your account</span>
            <ul className="mt-4 border-b border-ivory/10">
              {areas.map(({ label, icon: Icon }, i) => (
                <li
                  key={label}
                  className={`flex items-center gap-3 border-t border-ivory/10 py-3 text-[13px] ${i === 0 ? "text-ivory" : "text-ivory/60"}`}
                >
                  <Icon className={`size-4 shrink-0 ${i === 0 ? "text-gold" : ""}`} strokeWidth={1.5} />
                  {label}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <div className="flex items-baseline justify-between text-[11px] text-mist">
                <span>Profile progress</span>
                <span className="font-display text-[15px] italic text-gold">2 of 3 steps</span>
              </div>
              <div className="mt-2.5 h-1 w-full bg-ivory/10">
                <div className="h-full w-2/3 bg-gold" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PortalPreview() {
  return (
    <section id="portal" className="overflow-hidden bg-navy py-24 text-ivory lg:py-36">
      <Container className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <Eyebrow tone="dark">The candidate portal</Eyebrow>
          <h2 className="t-display-lg mt-7 max-w-[13ch]">
            Your next opportunity, one platform <span className="accent-on-dark">away.</span>
          </h2>
          <p className="t-lead mt-7 max-w-[46ch] text-ivory/75">
            Create your profile once. Then search roles as employers post them, save the ones that fit and follow
            your applications, all in one place.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
            <Button href={portal.register}>Create Your Profile</Button>
            <TextLink href={portal.signIn} tone="dark">
              Sign in
            </TextLink>
          </div>
        </div>
        <div className="lg:col-span-7">
          <Reveal y={36}>
            <PortalMock />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
