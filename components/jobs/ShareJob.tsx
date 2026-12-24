"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { SocialIcon } from "@/components/ui/SocialIcon";

const control =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 text-[14px] font-medium text-porcelain/85 transition-colors duration-200 hover:text-porcelain";

const never = () => () => {};
const canShare = () => typeof navigator.share === "function";

/** Pass a role on: WhatsApp, the phone's own share sheet where there is one, or a copied link. */
export function ShareJob({ title }: { title: string }) {
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  const hasSheet = useSyncExternalStore(never, canShare, () => false);
  /** The address without anything a search or a campaign added to it. */
  const address = () => window.location.origin + window.location.pathname;

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 3000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className="relative flex flex-wrap items-center gap-x-7 gap-y-1">
      <button
        type="button"
        className={control}
        onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`${title}\n${address()}`)}`, "_blank", "noopener,noreferrer")}
      >
        <SocialIcon name="whatsapp" className="size-4" />
        Send on WhatsApp
      </button>
      {hasSheet ? (
        <button
          type="button"
          className={control}
          // Closing the sheet without choosing anything rejects the promise; that is not a fault.
          onClick={() => navigator.share({ title, url: address() }).catch(() => {})}
        >
          <Share2 aria-hidden="true" className="size-4" strokeWidth={1.75} />
          Share
        </button>
      ) : null}
      <button
        type="button"
        className={control}
        onClick={() =>
          navigator.clipboard
            .writeText(address())
            .then(() => setCopied("yes"))
            .catch(() => setCopied("failed"))
        }
      >
        {copied === "yes" ? <Check aria-hidden="true" className="size-4 text-champagne" strokeWidth={2} /> : <Link2 aria-hidden="true" className="size-4" strokeWidth={1.75} />}
        {copied === "yes" ? "Link copied" : "Copy link"}
      </button>
      {/* Out of the row, so an empty message does not push it off its edge. */}
      <span role="status" className={copied === "failed" ? "basis-full text-[14px] text-stone" : "sr-only"}>
        {copied === "yes" ? "Link copied" : copied === "failed" ? "The link could not be copied. Copy it from the address bar." : ""}
      </span>
    </div>
  );
}
