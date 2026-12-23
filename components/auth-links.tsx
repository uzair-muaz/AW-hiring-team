"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/components/auth-frame";

function Switch({ href, children }: { href: string; children: React.ReactNode }) {
  const next = useSearchParams().get("next");
  return (
    <Link href={next ? `${href}?next=${encodeURIComponent(next)}` : href} className={auth.link}>
      {children}
    </Link>
  );
}

/** The link between signing in and registering. It carries the page the person was on their way to. */
export function AuthSwitch(props: { href: string; children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <Link href={props.href} className={auth.link}>
          {props.children}
        </Link>
      }
    >
      <Switch {...props} />
    </Suspense>
  );
}
