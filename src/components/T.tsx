"use client";

import { useLanguage } from "@/lib/language";

/** Renders English (default) or Tagalog text based on the header toggle. */
export function T({ tl, en }: { tl: string; en: string }) {
  return useLanguage() === "en" ? en : tl;
}
