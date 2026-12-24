"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { Button, Container, SiteLink, Wordmark } from "@/components/ui";
import { cn } from "@/lib/cn";
import { navigation, portal, type NavEntry } from "@/lib/site";

const barLink =
  "link-draw inline-flex min-h-11 items-center gap-1.5 text-[14px] font-medium tracking-[0.01em] transition-colors duration-200 hover:text-porcelain";
const sectionIds = navigation.flatMap((entry) => entry.sections ?? []);

/** Tells the bar which page is open. On its own, because reading the route can wait on pages rendered on request. */
function PageWatch({ onPage }: { onPage: (page: string | null) => void }) {
  const page = useSelectedLayoutSegment();
  useEffect(() => onPage(page), [page, onPage]);
  return null;
}

/** A group in the bar. Opens under a mouse at once, or with a click, a tap or the keyboard. */
function NavGroup({
  entry,
  page,
  current,
  open,
  setOpen,
}: {
  entry: NavEntry;
  page: string | null;
  current: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const hovering = useRef(false);
  const timer = useRef<number>(undefined);
  const id = `menu-${entry.label.toLowerCase()}`;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <li
      className="relative flex h-20 items-center"
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        window.clearTimeout(timer.current);
        hovering.current = true;
        setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        hovering.current = false;
        // A short grace, so cutting the corner to the panel does not close it.
        timer.current = window.setTimeout(() => setOpen(false), 140);
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        button.current?.focus();
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        data-current={current}
        onClick={() => setOpen(hovering.current || !open)}
        className={cn(barLink, current || open ? "text-porcelain" : "text-porcelain/80")}
      >
        {entry.label}
        <ChevronDown aria-hidden="true" strokeWidth={1.75} className={cn("size-3.5 transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} />
      </button>
      <div
        id={id}
        inert={!open}
        className={cn(
          "absolute left-1/2 top-full w-[21rem] -translate-x-1/2 border border-t-0 border-line bg-midnight p-2 transition-[opacity,visibility,translate] duration-200 ease-out motion-reduce:transition-none",
          open ? "visible opacity-100" : "invisible -translate-y-1 opacity-0",
        )}
      >
        <ul>
          {entry.items?.map((item) => {
            const here = item.href === `/${page}`;
            return (
              <li key={item.href}>
                <SiteLink
                  href={item.href}
                  aria-current={here ? "page" : undefined}
                  className="block px-4 py-3 transition-colors duration-150 hover:bg-graphite focus-visible:bg-graphite focus-visible:-outline-offset-2"
                >
                  <span className={cn("block text-[15px] font-semibold leading-snug", here && "text-champagne")}>{item.label}</span>
                  <span className="mt-0.5 block text-[14px] leading-snug text-stone">{item.detail}</span>
                </SiteLink>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}

/**
 * Fixed navigation: transparent over the hero, solid once scrolled, a full-screen menu on small screens.
 * The entry for the open page, or for the landing section on screen, is underlined.
 */
export function Navbar() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState<string | null>(null);
  const [page, setPage] = useState<string | null>(null);
  const [section, setSection] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setSolid(window.scrollY > 48);
      // The section that crosses a line a little above the middle of the window.
      const line = window.innerHeight * 0.4;
      const here = sectionIds.find((id) => {
        const box = document.getElementById(id)?.getBoundingClientRect();
        return box && box.top <= line && box.bottom > line;
      });
      setSection(here ?? null);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [page]);

  // A tap or click anywhere else puts the open panel away.
  useEffect(() => {
    if (!group) return;
    const onDown = (event: PointerEvent) => {
      if (!barRef.current?.contains(event.target as Node)) setGroup(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [group]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    firstLinkRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const desktop = window.matchMedia("(min-width: 1280px)");
    const onDesktop = () => desktop.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  function close() {
    setOpen(false);
    toggleRef.current?.focus();
  }

  const current = (navigation.find((entry) => section && entry.sections?.includes(section)) ?? navigation.find((entry) => page && entry.pages?.includes(page)))?.label;
  const groups = navigation.filter((entry) => entry.items);
  const links = navigation.filter((entry) => entry.href);

  return (
    // The bar stays mounted between the public pages, so following any link in it closes the menus.
    <div
      onClick={(event) => {
        if (!(event.target as Element).closest("a")) return;
        setOpen(false);
        setGroup(null);
      }}
    >
      <Suspense fallback={null}>
        <PageWatch onPage={setPage} />
      </Suspense>
      <header
        ref={barRef}
        className={cn(
          "fixed inset-x-0 top-0 z-50 text-porcelain transition-[background-color,box-shadow] duration-300",
          solid || open || group ? "bg-midnight shadow-[0_1px_0_var(--color-line)]" : "bg-transparent",
        )}
      >
        <Container className="flex h-20 items-center justify-between gap-6">
          <SiteLink href="/#top" className="flex min-h-11 items-center">
            <Wordmark />
            <span className="sr-only">, home</span>
          </SiteLink>

          <nav aria-label="Primary" className="hidden xl:block">
            <ul className="flex items-center gap-10">
              {navigation.map((entry) =>
                entry.href ? (
                  <li key={entry.label}>
                    <SiteLink
                      href={entry.href}
                      data-current={current === entry.label}
                      aria-current={current === entry.label ? "location" : undefined}
                      className={cn(barLink, current === entry.label ? "text-porcelain" : "text-porcelain/80")}
                    >
                      {entry.label}
                    </SiteLink>
                  </li>
                ) : (
                  <NavGroup
                    key={entry.label}
                    entry={entry}
                    page={page}
                    current={current === entry.label}
                    open={group === entry.label}
                    // Closing one must not close another that has just opened.
                    setOpen={(next) => setGroup((was) => (next ? entry.label : was === entry.label ? null : was))}
                  />
                ),
              )}
            </ul>
          </nav>

          <div className="flex items-center gap-2 sm:gap-5">
            <Link href={portal.signIn} className={cn(barLink, "text-porcelain/80 max-md:hidden")}>
              Sign in
            </Link>
            <div className="hidden sm:block">
              <Button href={portal.jobs} size="sm">
                Find Jobs
              </Button>
            </div>
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => (open ? close() : setOpen(true))}
              className="-mr-2 grid size-11 place-items-center transition-transform duration-200 active:scale-95 xl:hidden"
            >
              {open ? <X aria-hidden="true" className="size-6" strokeWidth={1.5} /> : <Menu aria-hidden="true" className="size-6" strokeWidth={1.5} />}
            </button>
          </div>
        </Container>
      </header>

      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        data-lenis-prevent
        className={cn(
          "fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-midnight text-porcelain transition-[clip-path] duration-500 ease-expo motion-reduce:transition-none xl:hidden",
          open ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_0_100%_0)]",
        )}
      >
        <Container className="flex min-h-full flex-col justify-between gap-10 pb-8 pt-28">
          <nav aria-label="Mobile" className="grid gap-9 md:grid-cols-2 md:gap-x-10">
            {groups.map((entry, g) => (
              <div key={entry.label}>
                <h2 className="text-[14px] font-semibold text-champagne">{entry.label}</h2>
                <ul className="mt-2 border-t border-line">
                  {/* Finding jobs is the button below. */}
                  {entry.items
                    ?.filter((item) => item.href !== portal.jobs)
                    .map((item, i) => (
                      <li key={item.href} className="border-b border-line">
                        <SiteLink
                          ref={g === 0 && i === 0 ? firstLinkRef : undefined}
                          href={item.href}
                          aria-current={item.href === `/${page}` ? "page" : undefined}
                          className="flex min-h-14 items-center font-display text-[28px] leading-none aria-[current=page]:text-champagne"
                        >
                          {item.label}
                        </SiteLink>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
            <ul className="flex flex-wrap gap-x-8 md:col-span-2">
              {links.map((entry) => (
                <li key={entry.label}>
                  <SiteLink href={entry.href!} className="flex min-h-11 items-center text-[16px] font-medium text-porcelain/85">
                    {entry.label}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </nav>
          {/* From tablets up, both are in the bar. */}
          <div className="grid grid-cols-2 gap-3 md:hidden">
            <Button href={portal.jobs} className="max-sm:px-3">
              Find Jobs
            </Button>
            <Button href={portal.signIn} variant="outline" arrow={false} className="max-sm:px-3">
              Sign in
            </Button>
          </div>
        </Container>
      </div>
    </div>
  );
}
