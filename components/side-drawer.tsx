"use client";

import { Theme } from "@radix-ui/themes";
import { X } from "lucide-react";
import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

const WIDTH = {
  sm: "sm:max-w-[420px]",
  md: "sm:max-w-[520px]",
  lg: "sm:max-w-[640px]",
} as const;

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The drawer's pinned footer, for <DrawerFooter> to render into. `undefined` means "not inside a drawer". */
const FooterSlot = createContext<HTMLElement | null | undefined>(undefined);

/**
 * A form's actions. Inside a drawer they are pinned under the scrolling body; on a page they sit
 * under the form. The buttons live outside the <form> element when pinned, so give a submit button
 * the form's id: <Button type="submit" form={id}>.
 */
export function DrawerFooter({ children }: { children: React.ReactNode }) {
  const slot = useContext(FooterSlot);
  if (slot === undefined) {
    return <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-dash-border pt-5">{children}</div>;
  }
  return slot ? createPortal(children, slot) : null;
}

/**
 * The one way anything opens over a portal page: forms, confirmations, the inbox, a candidate's details.
 * It slides in from the right, traps the keyboard while it is open and gives focus back when it closes.
 * `footer` stays pinned under the scrolling body and holds the actions.
 */
export function SideDrawer({
  open,
  title,
  description,
  onClose,
  children,
  footer,
  size = "md",
  busy = false,
}: {
  open: boolean;
  title: string;
  description?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: keyof typeof WIDTH;
  /** While true, Escape and the backdrop do not close the drawer. */
  busy?: boolean;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const [footerSlot, setFooterSlot] = useState<HTMLElement | null>(null);
  const state = useRef({ onClose, busy });
  useEffect(() => {
    state.current = { onClose, busy };
  });

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    function onKey(event: KeyboardEvent) {
      const panel = panelRef.current;
      if (event.key === "Escape") {
        // A select or menu inside the drawer handles its own Escape first.
        if (!event.defaultPrevented && !state.current.busy) state.current.onClose();
        return;
      }
      if (event.key !== "Tab" || !panel || !panel.contains(document.activeElement)) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((item) => item.offsetParent !== null);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[70]">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close"
        onClick={() => (busy ? undefined : onClose())}
        className="absolute inset-0 cursor-default bg-midnight/55 motion-safe:animate-[portal-fade-in_0.2s_ease-out]"
      />
      <Theme asChild appearance="light" accentColor="gold" grayColor="sand" radius="small" panelBackground="solid" hasBackground={false}>
        <aside
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className={cn(
            "absolute inset-y-0 right-0 flex w-full flex-col bg-dash-surface text-dash-text outline-none",
            "shadow-[-24px_0_48px_-24px_rgb(16_16_15/0.35)] motion-safe:animate-[portal-drawer-in_0.3s_var(--ease-expo)]",
            WIDTH[size],
          )}
        >
          <header className="flex items-start justify-between gap-4 border-b border-dash-border px-5 pb-4 pt-5 sm:px-6">
            <div className="min-w-0">
              <h2 id={titleId} className="font-display text-[26px] font-medium leading-[1.15] text-dash-text">
                {title}
              </h2>
              {description ? <p className="mt-1 text-[13px] leading-relaxed text-dash-muted-strong">{description}</p> : null}
            </div>
            <button
              type="button"
              onClick={() => (busy ? undefined : onClose())}
              aria-label="Close"
              className="-mr-2 -mt-1 inline-flex size-10 shrink-0 items-center justify-center rounded-[4px] text-dash-muted-strong transition-colors hover:bg-dash-bg hover:text-dash-text focus-visible:outline-2 focus-visible:outline-champagne-ink"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </header>
          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
            <FooterSlot.Provider value={footerSlot}>{children}</FooterSlot.Provider>
          </div>
          <footer
            ref={setFooterSlot}
            className="flex flex-wrap items-center justify-end gap-2 border-t border-dash-border bg-dash-wash px-5 py-4 empty:hidden sm:px-6"
          >
            {footer}
          </footer>
        </aside>
      </Theme>
    </div>,
    document.body,
  );
}
