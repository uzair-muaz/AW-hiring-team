"use client";

import { useMe } from "@/lib/hooks/queries";
import { Callout, Text } from "@radix-ui/themes";
import Link from "next/link";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: me, isLoading } = useMe();

  if (isLoading) return <Text color="gray">Checking access…</Text>;
  if (me?.role !== "admin") {
    return (
      <Callout.Root color="red">
        <Callout.Text>
          Admin access required. <Link href="/dashboard">Return home</Link>
        </Callout.Text>
      </Callout.Root>
    );
  }

  return children;
}