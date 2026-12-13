"use client";

import { useState, type FormEvent } from "react";
import type { Profile } from "@/lib/database";
import { friendlyError } from "@/lib/query";
import { refreshSession } from "@/lib/session";
import { db } from "@/lib/supabase/client";

type Result = { error: boolean; text: string };
const idle: Result = { error: false, text: "" };

function Status({ result }: { result: Result }) {
  return (
    <p
      className={`modal-note${result.error ? " is-error" : ""}`}
      role="status"
    >
      {result.text}
    </p>
  );
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const [result, setResult] = useState(idle);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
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
    if (error || !data?.length) {
      return setResult({
        error: true,
        text: friendlyError(error ?? { message: "Your profile was not saved." }),
      });
    }
    setResult({ error: false, text: "Profile saved." });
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
      <button type="submit" className="modal-submit">
        Save profile
      </button>
      <Status result={result} />
    </form>
  );
}

export function PasswordForm() {
  const [result, setResult] = useState(idle);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const password = String(form.get("password"));
    if (password !== form.get("confirm")) {
      return setResult({ error: true, text: "Passwords do not match." });
    }
    const { error } = await db().auth.updateUser({ password });
    if (error) {
      return setResult({ error: true, text: friendlyError(error) });
    }
    element.reset();
    setResult({ error: false, text: "Password changed." });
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
      <button type="submit" className="modal-submit">
        Change password
      </button>
      <Status result={result} />
    </form>
  );
}
