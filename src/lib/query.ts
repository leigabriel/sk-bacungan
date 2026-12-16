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
      return "Another article already uses that slug.";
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
  if (code === "42501") return "You do not have permission to do that.";
  return message || "Something went wrong. Please try again.";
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
