"use client";

import { useState, type FormEvent } from "react";
import { T } from "@/components/T";
import { Spinner } from "@/components/ui/Spinner";
import { fullName } from "@/lib/format";
import { useSession } from "@/lib/session";
import { toast } from "@/lib/toast";
import { db } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/** Sends a message to the SK. Admins review them in Community Management. */
export function MessageForm({ onSent }: { onSent?: () => void }) {
  const { profile } = useSession();
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    if (busy) return;
    setBusy(true);
    const { error: failure } = await db()
      .from("community_messages")
      .insert({
        user_id: profile?.id ?? null,
        name: value("name"),
        email: value("email"),
        message: value("message"),
      });
    setBusy(false);
    if (failure) return toast.error(failure);
    element.reset();
    toast.success({
      tl: "Naipadala ang iyong mensahe. Salamat!",
      en: "Your message was sent. Thank you!",
    });
    onSent?.();
  };

  if (!isSupabaseConfigured) {
    return (
      <p className="modal-note">
        <T
          tl="Hindi pa makapagpadala ng mensahe ngayon. Subukan muli mamaya."
          en="Messages cannot be sent right now. Please try again later."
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
        {busy && <Spinner />}
        {busy ? (
          <T tl="Ipinapadala…" en="Sending…" />
        ) : (
          <T tl="Ipadala" en="Send message" />
        )}
      </button>
    </form>
  );
}
