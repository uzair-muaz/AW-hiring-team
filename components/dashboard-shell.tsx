"use client";

import "@radix-ui/themes/styles.css";
import {
  Badge,
  Box,
  Button,
  DropdownMenu,
  Flex,
  Separator,
  Text,
  Theme,
} from "@radix-ui/themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api/fetcher";
import { useMe, useNotifications } from "@/lib/hooks/queries";
import { queryKeys } from "@/lib/query-keys";
import { useQueryClient } from "@tanstack/react-query";
import styles from "./dashboard-shell.module.css";

const links = [
  { href: "/dashboard", label: "Home" },
  { href: "/dashboard/jobs", label: "Jobs" },
  { href: "/dashboard/applications", label: "Applications" },
  { href: "/dashboard/saved", label: "Saved" },
  { href: "/dashboard/searches", label: "Searches" },
  { href: "/dashboard/profile", label: "Profile" },
];

const adminLinks = [
  { href: "/dashboard/admin", label: "Overview" },
  { href: "/dashboard/admin/jobs", label: "Manage jobs" },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: me } = useMe();
  const { data: inbox } = useNotifications();
  const qc = useQueryClient();
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  async function logout() {
    await apiFetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function markRead() {
    await apiFetch("/api/notifications", { method: "PATCH" });
    await qc.invalidateQueries({ queryKey: queryKeys.notifications.list() });
  }

  const inboxButton = (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <Button variant="soft" size="1">
          Inbox
          {(inbox?.unread ?? 0) > 0 ? (
            <Badge color="gold" ml="1">
              {inbox?.unread}
            </Badge>
          ) : null}
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content style={{ width: "min(320px, calc(100vw - 32px))" }}>
        <DropdownMenu.Item onSelect={markRead}>Mark all read</DropdownMenu.Item>
        <DropdownMenu.Separator />
        {(inbox?.notifications ?? []).length === 0 ? (
          <DropdownMenu.Item disabled>No updates yet</DropdownMenu.Item>
        ) : (
          inbox?.notifications.map((note) => (
            <DropdownMenu.Item key={note.id} asChild>
              <Link href={note.href ?? "/dashboard"}>
                <Flex direction="column" gap="1">
                  <Text size="2" weight={note.read ? "regular" : "bold"}>
                    {note.title}
                  </Text>
                  <Text size="1" color="gray">
                    {note.body}
                  </Text>
                </Flex>
              </Link>
            </DropdownMenu.Item>
          ))
        )}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );

  return (
    <Theme className={styles.brand} appearance="dark" accentColor="gold" grayColor="sand" radius="medium" panelBackground="solid">
      <div className={styles.frame}>
        <header className={styles.topbar}>
          <Button className={styles.menuButton} variant="outline" size="2" onClick={() => setNavOpen((open) => !open)}>
            {navOpen ? "Close" : "Menu"}
          </Button>
          <Text weight="bold">Agency</Text>
          {inboxButton}
        </header>
        <aside className={`${styles.sidebar} ${navOpen ? styles.sidebarOpen : ""}`}>
          <Flex direction="column" gap="4">
            <Flex align="center" justify="between" display={{ initial: "none", md: "flex" }}>
              <Text size="4" weight="bold">
                Agency
              </Text>
              {inboxButton}
            </Flex>
            <Flex direction="column" gap="1">
              {links.map((link) => (
                <NavLink key={link.href} href={link.href} pathname={pathname} label={link.label} />
              ))}
            </Flex>
            {me?.role === "admin" ? (
              <>
                <Separator size="4" />
                <Text size="1" color="gray" weight="medium">
                  Admin
                </Text>
                <Flex direction="column" gap="1">
                  {adminLinks.map((link) => (
                    <NavLink
                      key={link.href}
                      href={link.href}
                      pathname={pathname}
                      label={link.label}
                      exact={link.href === "/dashboard/admin"}
                    />
                  ))}
                </Flex>
              </>
            ) : null}
            <Separator size="4" />
            <Text size="1" color="gray">
              {me?.email}
            </Text>
            <Button variant="outline" onClick={logout}>
              Sign out
            </Button>
          </Flex>
        </aside>
        <Box className={styles.main}>{children}</Box>
      </div>
    </Theme>
  );
}

function NavLink({
  href,
  label,
  pathname,
  exact,
}: {
  href: string;
  label: string;
  pathname: string;
  exact?: boolean;
}) {
  const active = exact
    ? pathname === href
    : pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
  return (
    <Button asChild variant={active ? "soft" : "ghost"} color={active ? "indigo" : "gray"} style={{ justifyContent: "flex-start", width: "100%" }}>
      <Link href={href}>{label}</Link>
    </Button>
  );
}