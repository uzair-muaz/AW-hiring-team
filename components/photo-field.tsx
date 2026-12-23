"use client";

import { Button } from "@radix-ui/themes";
import { useQueryClient } from "@tanstack/react-query";
import { Camera, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { ConfirmDrawer } from "@/components/confirm-drawer";
import { Avatar } from "@/components/portal";
import { sessionEnded } from "@/lib/auth/boundary";
import { queryKeys } from "@/lib/query-keys";

const EDGE = 640;
const ACCEPT = "image/jpeg,image/png,image/webp";

/**
 * Crops the chosen picture to a centred square, scales it to 640px and re-encodes it as a JPEG. That
 * keeps uploads small on a slow connection and drops whatever the camera wrote into the file
 * (location, device) before it leaves the phone.
 */
async function prepare(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const side = Math.min(bitmap.width, bitmap.height);
    const size = Math.min(EDGE, side);
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("no canvas");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, size, size);
    context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("no blob"))), "image/jpeg", 0.86),
    );
  } finally {
    bitmap.close();
  }
}

async function send(method: "POST" | "DELETE", body?: FormData) {
  const res = await fetch("/api/profile/photo", { method, body, credentials: "include" });
  if (!res.ok) {
    if (res.status === 401) sessionEnded();
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(data?.error ?? "The photo could not be saved. Try again.");
  }
}

/** The profile photo: shows the current one, uploads a new one, removes it. */
export function PhotoField({ name, photoUrl }: { name: string; photoUrl: string | null }) {
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"upload" | "remove" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  async function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(null);
    if (!ACCEPT.split(",").includes(file.type)) {
      setError("Use a JPG, PNG or WebP photo.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError("That photo is too large. Choose one under 12 MB.");
      return;
    }
    setBusy("upload");
    try {
      let blob: Blob;
      try {
        blob = await prepare(file);
      } catch {
        throw new Error("That file could not be read as a photo. Try another one.");
      }
      const form = new FormData();
      form.append("photo", blob, "photo.jpg");
      await send("POST", form);
      await qc.invalidateQueries({ queryKey: queryKeys.auth.me() });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The photo could not be saved. Try again.");
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    setBusy("remove");
    setError(null);
    try {
      await send("DELETE");
      await qc.invalidateQueries({ queryKey: queryKeys.auth.me() });
      setConfirmRemove(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The photo could not be removed. Try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-5">
      <Avatar name={name} src={photoUrl} size={88} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap gap-2">
          <input ref={input} type="file" accept={ACCEPT} onChange={onPick} className="sr-only" aria-label="Choose a profile photo" tabIndex={-1} />
          <Button type="button" variant="outline" onClick={() => input.current?.click()} disabled={busy !== null}>
            <Camera size={16} strokeWidth={1.75} aria-hidden="true" />
            {busy === "upload" ? "Uploading…" : photoUrl ? "Change photo" : "Add a photo"}
          </Button>
          {photoUrl ? (
            <Button type="button" variant="ghost" color="red" onClick={() => setConfirmRemove(true)} disabled={busy !== null}>
              <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
              Remove
            </Button>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="mt-2 text-[13px] font-medium text-dash-danger">
            {error}
          </p>
        ) : (
          <p className="mt-2 text-[12.5px] leading-snug text-dash-muted-strong">
            A clear photo of your face, like a passport photo. JPG, PNG or WebP. Only you and the recruitment team can see it.
          </p>
        )}
      </div>

      <ConfirmDrawer
        open={confirmRemove}
        title="Remove your photo?"
        description="Recruiters will see your initials in its place. You can add a photo again at any time."
        confirmLabel="Remove photo"
        tone="danger"
        pending={busy === "remove"}
        error={confirmRemove ? error : null}
        onCancel={() => setConfirmRemove(false)}
        onConfirm={remove}
      />
    </div>
  );
}
