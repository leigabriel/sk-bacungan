"use client";

import { useSyncExternalStore } from "react";
import type { Profile } from "@/lib/database";
import { db } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type Session = { profile: Profile | null; loading: boolean };

const signedOut: Session = { profile: null, loading: false };
const pending: Session = { profile: null, loading: isSupabaseConfigured };

let session = pending;
let started = false;
const listeners = new Set<() => void>();

function publish(next: Session) {
  session = next;
  listeners.forEach((listener) => listener());
}

async function load(userId: string | undefined) {
  if (!userId) return publish(signedOut);
  const { data } = await db()
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  publish({ profile: (data as Profile | null) ?? null, loading: false });
}

export async function refreshSession() {
  if (!isSupabaseConfigured) return;
  const { data } = await db().auth.getSession();
  await load(data.session?.user.id);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started && isSupabaseConfigured) {
    started = true;
    db().auth.onAuthStateChange((_event, value) => {
      // Supabase calls must not run inside this callback.
      setTimeout(() => load(value?.user.id), 0);
    });
  }
  return () => listeners.delete(listener);
}

export function useSession() {
  return useSyncExternalStore(
    subscribe,
    () => session,
    () => pending,
  );
}

export async function signOut(scope: "local" | "global" = "local") {
  await db().auth.signOut({ scope });
  window.location.assign("/login");
}
