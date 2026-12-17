"use client";

import { useState } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { toast } from "@/lib/toast";
import { isPrivateFile, signedUrl } from "@/lib/storage";
import { safeUrl } from "@/lib/format";

/** Opens an uploaded file. Private files get a short-lived signed link. */
export function StoredFileLink({
  value,
  label = "Open file",
}: {
  value: string;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);

  if (isPrivateFile(value)) {
    const open = async () => {
      if (busy) return;
      setBusy(true);
      try {
        window.open(await signedUrl(value), "_blank", "noopener,noreferrer");
      } catch (cause) {
        toast.error(cause);
      } finally {
        setBusy(false);
      }
    };
    return (
      <>
        <button
          type="button"
          className="text-button"
          disabled={busy}
          onClick={open}
        >
          {busy && <Spinner />} {label} (private) ↗
        </button>
      </>
    );
  }

  const url = safeUrl(value);
  return url ? (
    <a className="text-button" href={url} target="_blank" rel="noreferrer">
      {label} ↗
    </a>
  ) : (
    <span>—</span>
  );
}
