"use client";

import { useState, type FormEvent } from "react";
import { T } from "@/components/T";
import { fullName } from "@/lib/format";
import { friendlyError } from "@/lib/query";
import { useSession } from "@/lib/session";
import { db } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/** Sends a message to the SK. Admins review them in Community Management. */
export function MessageForm({ onSent }: { onSent?: () => void }) {
  const { profile } = useSession();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    setBusy(true);
    setSent(false);
    setError("");
    const { error: failure } = await db()
      .from("community_messages")
      .insert({
        user_id: profile?.id ?? null,
        name: value("name"),
        email: value("email"),
        message: value("message"),
      });
    setBusy(false);
    if (failure) return setError(friendlyError(failure));
    element.reset();
    setSent(true);
    onSent?.();
  };

  if (!isSupabaseConfigured) {
    return (
      <p className="modal-note">
        <T
          tl="Hindi pa nakakonekta ang database, kaya hindi makapagpadala ng mensahe."
          en="The database is not connected yet, so messages cannot be sent."
        />
      </p>
    );
  }

  return (
    <form
      className="modal-form"
      onSubmit={submit}
      key={profile?.id ?? "guest"}
    >
      <label>
        <span>
          <T tl="Pangalan" en="Name" />
        </span>
        <input
          name="name"
          required
          maxLength={120}
          autoComplete="name"
          defaultValue={profile ? fullName(profile) : ""}
        />
      </label>
      <label>
        <span>Email</span>
        <input
          name="email"
          required
          type="email"
          maxLength={200}
          autoComplete="email"
          defaultValue={profile?.email ?? ""}
        />
      </label>
      <label>
        <span>
          <T tl="Mensahe" en="Message" />
        </span>
        <textarea name="message" required rows={4} maxLength={2000} />
      </label>
      <button type="submit" className="modal-submit" disabled={busy}>
        {busy ? (
          <T tl="Ipinapadala…" en="Sending…" />
        ) : (
          <T tl="Ipadala" en="Send message" />
        )}
      </button>
      <p className={`modal-note${error ? " is-error" : ""}`} role="status">
        {error ||
          (sent && (
            <T
              tl="Naipadala ang iyong mensahe."
              en="Your message was sent."
            />
          ))}
      </p>
    </form>
  );
}
