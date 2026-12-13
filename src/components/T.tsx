"use client";

import { useLanguage } from "@/lib/language";

/**
 * Body content in English (default) or Filipino. Menus, titles, and the footer
 * stay in English, so they do not use this component.
 */
export function T({ tl, en }: { tl: string; en: string }) {
  return useLanguage() === "en" ? en : tl;
}
