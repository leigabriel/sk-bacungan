"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { db } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type Client = ReturnType<typeof db>;
type Result<T> = {
  data: T | null;
  error: { message: string; code?: string } | null;
};

/** Returns the rows of a Supabase response, or throws its error. */
export function unwrap<T>({ data, error }: Result<T>): T {
  if (error) throw error;
  return data as T;
}

/** Words that only a programmer would understand. */
const technical =
  /violates|constraint|relation "|column "|schema|syntax|PGRST|JWT|jwt|TypeError|ReferenceError|undefined|\bnull\b|duplicate key|row-level|policy|stack|\bSQL\b|permission denied|invalid input|NetworkError|Failed to|fetch|abort|ECONN|ENOTFOUND|timeout|\bHTTP\b|\b[45]\d\d\b|\{|\}|\[object|Unexpected token|cannot read|is not a function|JSON/i;

/** Plain-language text for a failure, never a raw technical message. */
export function plainMessage(message: string | undefined | null) {
  const text = (message ?? "").trim();
  if (!text) return "Something went wrong. Please try again.";
  if (/failed to fetch|networkerror|load failed|econn|enotfound|network request/i.test(text)) {
    return "We could not reach the server. Check your internet connection and try again.";
  }
  if (/jwt|session|refresh token|not authenticated/i.test(text)) {
    return "Your session has ended. Please log in again.";
  }
  if (/rate limit|too many/i.test(text)) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (/row-level security|permission denied|not allowed|forbidden/i.test(text)) {
    return "You do not have permission to do that.";
  }
  if (technical.test(text)) return "Something went wrong. Please try again.";
  return text;
}

/** Turns database errors into something a person can act on. */
export function friendlyError(error: unknown) {
  const { code, message } = (error ?? {}) as {
    code?: string;
    message?: string;
  };
  if (code === "23505") {
    if (message?.includes("officials_single_seat_idx")) {
      return "Another published official already holds that position. Archive or unpublish them first.";
    }
    if (message?.includes("blogs_slug_key")) {
      return "Another article already uses that web address. Please choose a different one.";
    }
    if (message?.includes("budgets_fiscal_year_key")) {
      return "A budget for that fiscal year already exists. Check Trash if you do not see it.";
    }
    if (message?.includes("budget_allocations_budget_id_category_key")) {
      return "That budget already has an allocation with this category. Check Trash if you do not see it.";
    }
    return "A record with that value already exists. Check Trash if you do not see it.";
  }
  if (code === "23514") return "One of the values is outside the allowed range.";
  if (code === "23503") return "That record is still in use somewhere else.";
  if (code === "42501") return "You do not have permission to do that.";
  // Messages written on purpose in the database (for example the seven-member
  // limit) are readable as they are; anything technical is replaced.
  if (code === "P0001" && message) {
    if (/already uses the slug/i.test(message)) {
      return "Another article already uses that web address. Please choose a different one.";
    }
    return message;
  }
  if (typeof error === "string") return plainMessage(error);
  return plainMessage(message);
}

/**
 * Loads data in the browser. `key` reruns the loader when it changes, and
 * `reload` runs it again. Old data stays visible while reloading.
 */
export function useQuery<T>(load: (client: Client) => Promise<T>, key = "") {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<{
    request: string;
    data: T | null;
    error: string | null;
  }>({ request: "", data: null, error: null });
  const loader = useRef(load);
  const request = `${key}#${version}`;

  useEffect(() => {
    loader.current = load;
  });

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let live = true;
    loader.current(db()).then(
      (data) => live && setState({ request, data, error: null }),
      (error) =>
        live &&
        setState({ request, data: null, error: friendlyError(error) }),
    );
    return () => {
      live = false;
    };
  }, [request]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);

  return {
    data: state.data,
    error: state.error,
    loading: isSupabaseConfigured && state.request !== request,
    reload,
  };
}
