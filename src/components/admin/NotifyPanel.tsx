"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Xmark } from "reicon-react";
import { Async } from "@/components/ui/States";
import type { Message } from "@/lib/database";
import { formatDateTime } from "@/lib/format";
import { unwrap, useQuery } from "@/lib/query";

type Item = Pick<Message, "id" | "name" | "message" | "status" | "created_at">;

/**
 * Right-hand side panel for new community messages. Mount it to open it: it
 * loads the latest messages once and closes on Escape, the scrim, or a link.
 */
export function NotifyPanel({
  enabled,
  onClose,
}: {
  enabled: boolean;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const list = useQuery<Item[]>(async (client) =>
    unwrap(
      await client
        .from("community_messages")
        .select("id,name,message,status,created_at")
        .order("created_at", { ascending: false })
        .limit(20),
    ),
  );

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const items = list.data ?? [];
  const fresh = items.filter((item) => item.status === "new");
  const earlier = items.filter((item) => item.status !== "new").slice(0, 5);

  const row = (item: Item) => (
    <li key={item.id}>
      <Link href="/admin/community" onClick={onClose}>
        <span className={`notify-dot${item.status === "new" ? " is-new" : ""}`} />
        <span>
          <strong>{item.name || "Resident"}</strong>
          <span>{item.message}</span>
          <small>{formatDateTime(item.created_at)}</small>
        </span>
      </Link>
    </li>
  );

  return (
    <>
      <button
        type="button"
        className="admin-scrim notify-scrim"
        aria-label="Close notifications"
        onClick={onClose}
      />
      <aside
        className="notify-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Notifications"
      >
        <header>
          <div>
            <h2>Notifications</h2>
            <p>
              {enabled
                ? `${fresh.length} new message${fresh.length === 1 ? "" : "s"}`
                : "Alerts are off"}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="icon-button"
            aria-label="Close"
            onClick={onClose}
          >
            <Xmark size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="notify-body" data-lenis-prevent="">
          {!enabled && (
            <p className="notify-off">
              The bell badge is turned off. Turn it on in{" "}
              <Link href="/admin/settings" onClick={onClose}>
                Settings
              </Link>
              .
            </p>
          )}
          <Async
            loading={list.loading}
            error={list.error}
            empty={!items.length}
            onRetry={list.reload}
            emptyText="No messages yet."
          >
            {fresh.length > 0 && (
              <>
                <h3>New</h3>
                <ul>{fresh.map(row)}</ul>
              </>
            )}
            {earlier.length > 0 && (
              <>
                <h3>Earlier</h3>
                <ul>{earlier.map(row)}</ul>
              </>
            )}
            {!fresh.length && items.length > 0 && (
              <p className="notify-off">You are all caught up.</p>
            )}
          </Async>
        </div>

        <footer>
          <Link className="button" href="/admin/community" onClick={onClose}>
            Open messages
          </Link>
        </footer>
      </aside>
    </>
  );
}
