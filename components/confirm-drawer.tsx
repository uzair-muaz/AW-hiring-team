"use client";

import { Button } from "@radix-ui/themes";
import { SideDrawer } from "@/components/side-drawer";

/**
 * Asks before something is removed or withdrawn. It opens in the same side drawer as every form,
 * with the actions pinned at the bottom.
 */
export function ConfirmDrawer({
  open,
  title,
  description,
  confirmLabel = "Delete",
  tone = "danger",
  pending = false,
  error,
  onConfirm,
  onCancel,
  children,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: "danger" | "default";
  pending?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
  /** What is about to be affected, shown under the description. */
  children?: React.ReactNode;
}) {
  return (
    <SideDrawer
      open={open}
      title={title}
      onClose={onCancel}
      size="sm"
      busy={pending}
      footer={
        <>
          <Button variant="outline" onClick={onCancel} disabled={pending}>
            Cancel
          </Button>
          <Button color={tone === "danger" ? "red" : undefined} onClick={onConfirm} disabled={pending}>
            {pending ? "Working…" : confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-[14px] leading-relaxed text-dash-text">{description}</p>
      {children ? <div className="mt-4 rounded-[4px] border border-dash-border bg-dash-wash px-4 py-3">{children}</div> : null}
      {error ? (
        <p role="alert" className="mt-4 text-[13px] font-medium text-dash-danger">
          {error}
        </p>
      ) : null}
    </SideDrawer>
  );
}
