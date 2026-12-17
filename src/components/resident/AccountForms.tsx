"use client";

import { useState, type FormEvent } from "react";
import type { Profile } from "@/lib/database";
import { Spinner } from "@/components/ui/Spinner";
import { refreshSession } from "@/lib/session";
import { db } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [busy, setBusy] = useState(false);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    setBusy(true);
    const { data, error } = await db()
      .from("profiles")
      .update({
        first_name: value("first_name"),
        last_name: value("last_name"),
        phone: value("phone") || null,
        address: value("address") || null,
      })
      .eq("id", profile.id)
      .select("id");
    setBusy(false);
    if (error || !data?.length) {
      return toast.error(error ?? "Your profile could not be saved.");
    }
    toast.success("Your profile was saved.");
    refreshSession();
  };

  return (
    <form className="modal-form" onSubmit={save}>
      {(
        [
          ["first_name", "First name", "given-name", 80],
          ["last_name", "Last name", "family-name", 80],
          ["phone", "Phone (optional)", "tel", 40],
          ["address", "Address (optional)", "street-address", 200],
        ] as const
      ).map(([name, label, autoComplete, length]) => (
        <label key={name}>
          <span>{label}</span>
          <input
            name={name}
            autoComplete={autoComplete}
            maxLength={length}
            required={name.endsWith("name")}
            defaultValue={profile[name] ?? ""}
          />
        </label>
      ))}
      <button type="submit" className="modal-submit" disabled={busy}>
        {busy && <Spinner />}
        {busy ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [busy, setBusy] = useState(false);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const element = event.currentTarget;
    const form = new FormData(element);
    const password = String(form.get("password"));
    if (password !== form.get("confirm")) {
      return toast.error("The two passwords do not match.");
    }
    setBusy(true);
    const { error } = await db().auth.updateUser({ password });
    setBusy(false);
    if (error) return toast.error(error);
    element.reset();
    toast.success("Your password was changed.");
  };

  return (
    <form className="modal-form" onSubmit={save}>
      <label>
        <span>New password</span>
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
      </label>
      <label>
        <span>Confirm new password</span>
        <input
          name="confirm"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
      </label>
      <button type="submit" className="modal-submit" disabled={busy}>
        {busy && <Spinner />}
        {busy ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
