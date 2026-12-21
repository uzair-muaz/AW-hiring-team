"use client";

import "@radix-ui/themes/styles.css";
import "@/components/portal/portal.css";
import { Button, Theme } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Bookmark,
  BellRing,
  ClipboardList,
  FileText,
  House,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/portal";
import { SideDrawer } from "@/components/side-drawer";
import { Wordmark } from "@/components/ui";
import { apiFetch } from "@/lib/api/fetcher";
import { cn } from "@/lib/cn";
import { formatRelative } from "@/lib/format";
import { useMe, useNotifications } from "@/lib/hooks/queries";
import { queryKeys } from "@/lib/query-keys";
import { site } from "@/lib/site";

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
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: me } = useMe();
  const { data: inbox } = useNotifications();
  const qc = useQueryClient();
  const [navOpen, setNavOpen] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [marking, setMarking] = useState(false);

  const isAdmin = me?.role === "admin";
  const unread = inbox?.unread ?? 0;
  const name = me?.profile?.displayName || me?.email?.split("@")[0] || "";

  async function logout() {
    await apiFetch("/api/auth/logout", { method: "POST" });
    qc.clear();
    router.push("/login");
    router.refresh();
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

  return (
    <Theme appearance="light" accentColor="gold" grayColor="sand" radius="small" panelBackground="solid">
      <div className="flex min-h-screen flex-col bg-dash-bg text-dash-text md:flex-row">
        {/* Phone top bar */}
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 bg-dash-sidebar px-3 text-porcelain md:hidden">
          <button
            type="button"
            onClick={() => setNavOpen((value) => !value)}
            aria-expanded={navOpen}
            aria-controls="portal-nav"
            aria-label={navOpen ? "Close menu" : "Open menu"}
            className="inline-flex size-11 items-center justify-center rounded-[4px] text-porcelain hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-champagne"
          >
            {navOpen ? <X size={20} strokeWidth={1.75} aria-hidden="true" /> : <Menu size={20} strokeWidth={1.75} aria-hidden="true" />}
          </button>
          <Link href="/" aria-label={`${site.name} home`} className="inline-flex text-porcelain">
            <Wordmark />
          </Link>
          <button
            type="button"
            onClick={openInbox}
            aria-label={unread > 0 ? `Inbox, ${unread} unread` : "Inbox"}
            className="relative inline-flex size-11 items-center justify-center rounded-[4px] text-porcelain hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-champagne"
          >
            <Bell size={19} strokeWidth={1.75} aria-hidden="true" />
            {unread > 0 ? <span className="absolute right-2 top-2 size-2 rounded-full bg-champagne" /> : null}
          </button>
        </header>

        <aside
          id="portal-nav"
          className={cn(
            "z-30 w-full flex-col bg-dash-sidebar text-porcelain md:sticky md:top-0 md:flex md:h-screen md:w-[252px] md:shrink-0 md:overflow-y-auto",
            // On a phone the menu fills the screen under the top bar.
            navOpen ? "fixed inset-x-0 bottom-0 top-14 flex overflow-y-auto border-t border-line" : "hidden",
          )}
        >
          <div className="hidden px-6 pb-2 pt-7 md:block">
            <Link href="/" aria-label={`${site.name} home`} className="inline-flex text-porcelain focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne">
              <Wordmark />
            </Link>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">
              {isAdmin ? "Recruitment desk" : "Candidate portal"}
            </p>
          </div>

          <nav aria-label="Portal" className="flex flex-1 flex-col gap-6 px-3 py-5">
            {groups.map((group, index) => (
              <div key={group.label ?? index}>
                {group.label ? (
                  <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone/80">{group.label}</p>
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

          <div className="border-t border-line px-3 py-4">
            <div className="flex items-center gap-3 px-3">
              <Avatar name={name} dark />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-porcelain">{name || "…"}</p>
                <p className="truncate text-[12px] text-stone">{me?.email}</p>
              </div>
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-[4px] text-stone transition-colors hover:bg-white/[0.08] hover:text-porcelain focus-visible:outline-2 focus-visible:outline-champagne"
              >
                <LogOut size={17} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 pb-16 pt-6 sm:px-6 md:px-10 md:pb-24 md:pt-10">{children}</main>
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
  "group relative flex min-h-10 items-center gap-3 rounded-[4px] px-3 text-[14px] font-medium text-stone transition-colors hover:bg-white/[0.06] hover:text-porcelain focus-visible:outline-2 focus-visible:outline-champagne max-md:min-h-11 max-md:text-[15px]";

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
        active &&
          "bg-white/[0.08] font-semibold text-porcelain before:absolute before:inset-y-2 before:left-0 before:w-[2px] before:rounded-full before:bg-champagne",
      )}
    >
      <Icon size={17} strokeWidth={1.6} aria-hidden="true" className={cn("shrink-0", active && "text-champagne")} />
      {item.label}
    </Link>
  );
}
