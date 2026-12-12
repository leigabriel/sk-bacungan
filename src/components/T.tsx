"use client";

import { useLanguage } from "@/lib/language";

/** Renders Tagalog (default) or English text based on the header toggle. */
export function T({ tl, en }: { tl: string; en: string }) {
  return useLanguage() === "en" ? en : tl;
}
