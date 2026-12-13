import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  isSupabaseConfigured,
  supabaseKey,
  supabaseUrl,
} from "@/lib/supabase/config";

let client: SupabaseClient | null = null;

/** Browser client. Access is limited by Row Level Security, not by the app. */
export function db(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error("The database is not connected yet.");
  }
  client ??= createBrowserClient(supabaseUrl, supabaseKey);
  return client;
}
