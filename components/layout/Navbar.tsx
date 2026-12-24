"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button, Container, SiteLink, Wordmark } from "@/components/ui";
import { cn } from "@/lib/cn";
import { navLinks, portal } from "@/lib/site";

/** Fixed navigation: transparent over the hero, solid once scrolled, a full-screen menu on small screens. */
export function Navbar() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  // The bar stays mounted between the public pages, so following any link in it closes the menu.
  return (
    <div onClick={(event) => (event.target as Element).closest("a") && setOpen(false)}>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 text-porcelain transition-[background-color,box-shadow] duration-300",
          solid || open ? "bg-midnight shadow-[0_1px_0_var(--color-line)]" : "bg-transparent",
        )}
      >
        <Container className="flex h-20 items-center justify-between gap-6">
          <SiteLink href="/#top" className="flex min-h-11 items-center">
            <Wordmark />
            <span className="sr-only">, home</span>
          </SiteLink>

          <nav aria-label="Primary" className="hidden xl:block">
            <ul className="flex items-center gap-9 xl:gap-11">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <SiteLink href={link.href} className="link-draw inline-flex min-h-11 items-center text-[13.5px] font-medium tracking-[0.01em] text-porcelain/80 transition-colors duration-200 hover:text-porcelain">
                    {link.label}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2 sm:gap-5">
            <Link
              href={portal.signIn}
              className="link-draw hidden min-h-11 items-center text-[13.5px] font-medium tracking-[0.01em] text-porcelain/80 transition-colors duration-200 hover:text-porcelain md:inline-flex"
            >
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
          "fixed inset-0 z-40 overflow-y-auto bg-midnight text-porcelain transition-[clip-path] duration-500 ease-expo motion-reduce:transition-none xl:hidden",
          open ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_0_100%_0)]",
        )}
      >
        <Container className="flex min-h-full flex-col justify-between gap-12 pb-10 pt-28">
          <nav aria-label="Mobile">
            <ul className="flex flex-col">
              {navLinks.map((link, i) => (
                <li
                  key={link.href}
                  style={{ transitionDelay: open ? `${120 + i * 40}ms` : "0ms" }}
                  className={cn(
                    "border-b border-line transition-[opacity,transform] duration-500 ease-expo motion-reduce:transition-none",
                    open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
                  )}
                >
                  <SiteLink
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={link.href}
                    className="flex min-h-[4.5rem] items-center font-display text-[40px] leading-none"
                  >
                    {link.label}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-col gap-3">
            <Button href={portal.jobs} className="w-full">
              Find Jobs
            </Button>
            <Button href={portal.signIn} variant="outline" arrow={false} className="w-full">
              Sign in
            </Button>
          </div>
        </Container>
      </div>
    </div>
  );
}
