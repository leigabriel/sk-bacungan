"use client";

import { useLanguage } from "@/lib/language";

/** Page wordmark, scaled down for long words so it never overflows. */
export function HeroWord({ id, tl, en }: { id: string; tl: string; en: string }) {
  const text = useLanguage() === "en" ? en : tl;

  return (
    <h1
      className="about-hero-word"
      id={id}
      style={{ fontSize: `${Math.min(26, 165 / text.length)}cqw` }}
    >
      {text}
    </h1>
  );
}
