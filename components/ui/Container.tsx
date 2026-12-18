import { cn } from "@/lib/cn";

/** Page gutter and max width. Every section uses it so left and right edges line up. */
export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1360px] px-6 md:px-10 lg:px-14", className)}>{children}</div>;
}
