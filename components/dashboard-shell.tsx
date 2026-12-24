"use client";

import "@radix-ui/themes/styles.css";
import "@/components/portal/portal.css";
import { Button, Theme } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Bookmark,
  BellRing,
  Building2,
  ClipboardList,
  FileText,
  House,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldAlert,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Avatar } from "@/components/portal";
import { SideDrawer } from "@/components/side-drawer";
import { Wordmark } from "@/components/ui";
import { apiFetch } from "@/lib/api/fetcher";
import { holdNavigation, leaveTo, releaseNavigation } from "@/lib/auth/boundary";
import { cn } from "@/lib/cn";
import { formatRelative } from "@/lib/format";
import { useMe, useNotifications } from "@/lib/hooks/queries";
import { queryKeys } from "@/lib/query-keys";

type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

const candidateLinks: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: House, exact: true },
  { href: "/dashboard/jobs", label: "Find jobs", icon: Search },
  { href: "/dashboard/applications", label: "Applications", icon: FileText },
  { href: "/dashboard/saved", label: "Saved jobs", icon: Bookmark },
  { href: "/dashboard/searches", label: "Job alerts", icon: BellRing },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound },
];

const recruiterLinks: NavItem[] = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/admin/jobs", label: "Jobs & pipelines", icon: ClipboardList },
  { href: "/dashboard/admin/enquiries", label: "Employer enquiries", icon: Building2 },
  { href: "/dashboard/admin/reports", label: "Reported offers", icon: ShieldAlert },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: me } = useMe();
  const { data: inbox } = useNotifications();
  const qc = useQueryClient();
  const [navOpen, setNavOpen] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [marking, setMarking] = useState(false);
  const [signOut, setSignOut] = useState<"idle" | "pending" | "failed" | "done">("idle");

  // The content column is its own scroller, so a new page has to be put back at its top by hand.
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  const isAdmin = me?.role === "admin";
  const unread = inbox?.unread ?? 0;
  const name = me?.profile?.displayName || me?.email?.split("@")[0] || "";

  async function logout() {
    if (signOut === "pending" || signOut === "done") return;
    setSignOut("pending");
    holdNavigation();
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      releaseNavigation();
      setSignOut("failed");
      return;
    }
    // Take this account off the page before leaving it, so that a copy the browser keeps for its
    // Back button holds nothing, then load the sign-in page as a new page.
    flushSync(() => setSignOut("done"));
    qc.clear();
    leaveTo("/login");
  }

  async function markRead() {
    setMarking(true);
    try {
      await apiFetch("/api/notifications", { method: "PATCH" });
      await qc.invalidateQueries({ queryKey: queryKeys.notifications.list() });
    } finally {
      setMarking(false);
    }
  }

  function openInbox() {
    setNavOpen(false);
    setInboxOpen(true);
  }

  const groups: Array<{ label?: string; items: NavItem[] }> = isAdmin
    ? [
        { label: "Recruitment", items: recruiterLinks },
        // A recruiter can still walk through the portal as a candidate sees it.
        { label: "Candidate view", items: candidateLinks.filter((link) => link.href !== "/dashboard") },
      ]
    : [{ items: candidateLinks }];

  if (signOut === "done") {
    return (
      <div className="portal grid min-h-dvh place-items-center bg-dash-bg px-6 text-dash-text">
        <p role="status" className="text-[14px] font-medium text-dash-muted-strong">
          Signing you out…
        </p>
      </div>
    );
  }

  return (
    <Theme appearance="light" accentColor="gold" grayColor="gray" radius="small" panelBackground="solid">
      {/*
        From a tablet up the portal is an app frame: the sidebar and each page's heading stay where they
        are and only the content under the heading scrolls. On a phone the page scrolls as a document.
      */}
      <div className="portal bg-dash-bg text-dash-text md:grid md:h-dvh md:grid-cols-[248px_minmax(0,1fr)] md:overflow-hidden">
        {/* Phone top bar */}
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-dash-border bg-dash-surface px-2 md:hidden">
          <button
            type="button"
            onClick={() => setNavOpen((value) => !value)}
            aria-expanded={navOpen}
            aria-controls="portal-nav"
            aria-label={navOpen ? "Close menu" : "Open menu"}
            className={iconButton}
          >
            {navOpen ? <X size={20} strokeWidth={1.75} aria-hidden="true" /> : <Menu size={20} strokeWidth={1.75} aria-hidden="true" />}
          </button>
          <Link href="/" className="inline-flex text-dash-text">
            <Wordmark />
            <span className="sr-only"> home</span>
          </Link>
          <button
            type="button"
            onClick={openInbox}
            aria-label={unread > 0 ? `Inbox, ${unread} unread` : "Inbox"}
            className={cn(iconButton, "relative")}
          >
            <Bell size={19} strokeWidth={1.75} aria-hidden="true" />
            {unread > 0 ? <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-champagne ring-2 ring-dash-surface" /> : null}
          </button>
        </header>

        <aside
          id="portal-nav"
          className={cn(
            "z-30 w-full flex-col border-dash-border bg-dash-sidebar md:flex md:h-dvh md:overflow-y-auto md:border-r",
            // On a phone the menu fills the screen under the top bar.
            navOpen ? "fixed inset-x-0 bottom-0 top-14 flex overflow-y-auto" : "hidden",
          )}
        >
          <div className="hidden px-6 pb-3 pt-7 md:block">
            <Link href="/" className="inline-flex text-dash-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-ink">
              <Wordmark />
              <span className="sr-only"> home</span>
            </Link>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-dash-muted">
              {isAdmin ? "Recruitment desk" : "Candidate portal"}
            </p>
          </div>

          <nav aria-label="Portal" className="flex flex-1 flex-col gap-6 px-3 py-4">
            {groups.map((group, index) => (
              <div key={group.label ?? index}>
                {group.label ? (
                  <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-dash-muted">{group.label}</p>
                ) : null}
                <ul className="flex flex-col gap-0.5">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <NavLink item={item} pathname={pathname} onNavigate={() => setNavOpen(false)} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <button type="button" onClick={openInbox} className={cn(navRow, "w-full text-left")}>
                <Bell size={17} strokeWidth={1.6} aria-hidden="true" className="shrink-0" />
                <span className="flex-1">Inbox</span>
                {unread > 0 ? (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-champagne px-1.5 text-[11px] font-bold text-midnight">
                    {unread}
                    <span className="sr-only"> unread</span>
                  </span>
                ) : null}
              </button>
            </div>
          </nav>

          <div className="border-t border-dash-border px-3 py-3">
            <div className="flex items-center gap-2.5 pl-3">
              <Avatar name={name} size={32} src={me?.profile?.photoUrl} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-dash-text" title={name || undefined}>
                  {name || "…"}
                </p>
                <p className="truncate text-[12px] text-dash-muted-strong" title={me?.email}>
                  {me?.email}
                </p>
              </div>
              <button
                type="button"
                onClick={logout}
                disabled={signOut === "pending"}
                aria-label="Sign out"
                title="Sign out"
                className={cn(iconButton, "disabled:opacity-50")}
              >
                <LogOut size={17} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
            {signOut === "failed" ? (
              <p role="alert" className="mt-2 px-3 text-[12px] leading-snug text-dash-danger">
                You are still signed in: the sign-out did not go through. Check your connection and try again.
              </p>
            ) : null}
          </div>
        </aside>

        <main
          ref={mainRef}
          id="portal-main"
          tabIndex={-1}
          className="relative min-w-0 px-4 pb-16 outline-none sm:px-6 overflow-x-clip md:h-dvh md:overflow-y-auto md:overscroll-contain md:px-10 md:pb-20"
        >
          {children}
        </main>
      </div>

      <SideDrawer
        open={inboxOpen}
        title="Inbox"
        description={unread > 0 ? `${unread} unread` : "You are up to date."}
        onClose={() => setInboxOpen(false)}
        size="sm"
        footer={
          <Button variant="outline" onClick={markRead} disabled={unread === 0 || marking}>
            {marking ? "Marking…" : "Mark all as read"}
          </Button>
        }
      >
        {(inbox?.notifications ?? []).length === 0 ? (
          <p className="text-[14px] leading-relaxed text-dash-muted-strong">
            {isAdmin
              ? "New applications show here as they arrive."
              : "Updates on your applications and new roles that match your job alerts show here."}
          </p>
        ) : (
          <ul className="-mx-2 flex flex-col">
            {inbox?.notifications.map((note) => (
              <li key={note.id}>
                <Link
                  href={note.href ?? "/dashboard"}
                  onClick={() => setInboxOpen(false)}
                  className="flex gap-3 rounded-[4px] px-2 py-3 transition-colors hover:bg-dash-wash focus-visible:outline-2 focus-visible:outline-champagne-ink"
                >
                  <span
                    aria-hidden="true"
                    className={cn("mt-[7px] size-2 shrink-0 rounded-full", note.read ? "bg-dash-border" : "bg-champagne")}
                  />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-[14px] text-dash-text", note.read ? "font-medium" : "font-semibold")}>
                      {note.title}
                      {note.read ? null : <span className="sr-only"> (unread)</span>}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-relaxed text-dash-muted-strong">{note.body}</span>
                    <span className="mt-1 block text-[12px] text-dash-muted">{formatRelative(note.createdAt)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </SideDrawer>
    </Theme>
  );
}

const navRow =
  "group relative flex min-h-10 items-center gap-3 rounded-[4px] px-3 text-[14px] font-medium text-dash-muted-strong transition-colors hover:bg-dash-active hover:text-dash-text focus-visible:outline-2 focus-visible:outline-champagne-ink max-md:min-h-12 max-md:text-[15px]";

const iconButton =
  "inline-flex size-10 shrink-0 items-center justify-center rounded-[4px] text-dash-muted-strong transition-colors hover:bg-dash-active hover:text-dash-text focus-visible:outline-2 focus-visible:outline-champagne-ink max-md:size-11";

function NavLink({ item, pathname, onNavigate }: { item: NavItem; pathname: string; onNavigate: () => void }) {
  const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        navRow,
        active && "bg-dash-active font-semibold text-dash-text",
      )}
    >
      <Icon size={17} strokeWidth={1.6} aria-hidden="true" className={cn("shrink-0", active && "text-champagne-ink")} />
      {item.label}
    </Link>
  );
}
