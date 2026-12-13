export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** The site still builds and renders without a backend. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
