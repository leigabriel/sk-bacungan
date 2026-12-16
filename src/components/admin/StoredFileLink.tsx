"use client";

import { useState } from "react";
import { friendlyError } from "@/lib/query";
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
  const [error, setError] = useState("");

  if (isPrivateFile(value)) {
    const open = async () => {
      setError("");
      try {
        window.open(await signedUrl(value), "_blank", "noopener,noreferrer");
      } catch (cause) {
        setError(friendlyError(cause));
      }
    };
    return (
      <>
        <button type="button" className="text-button" onClick={open}>
          {label} (private) ↗
        </button>
        {error && (
          <small className="is-error" role="alert">
            {" "}
            {error}
          </small>
        )}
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
