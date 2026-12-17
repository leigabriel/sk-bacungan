"use client";

import { useSyncExternalStore } from "react";
import { friendlyError } from "@/lib/query";

export type ToastText = string | { tl: string; en: string };
export type ToastTone = "success" | "error";
export type ToastItem = { id: number; tone: ToastTone; text: ToastText };

let items: ToastItem[] = [];
let next = 1;
const listeners = new Set<() => void>();

const publish = (value: ToastItem[]) => {
  items = value;
  listeners.forEach((listener) => listener());
};

const add = (tone: ToastTone, text: ToastText) => {
  // The same message twice in a row only shows once.
  const last = items[items.length - 1];
  if (last && last.tone === tone && JSON.stringify(last.text) === JSON.stringify(text)) {
    return last.id;
  }
  const id = next++;
  publish([...items.slice(-3), { id, tone, text }]);
  return id;
};

/** Small messages that confirm what happened or explain what went wrong. */
export const toast = {
  success: (text: ToastText) => add("success", text),
  /** Accepts plain text, a bilingual pair, or an error of any kind. */
  error: (problem: unknown) =>
    add(
      "error",
      typeof problem === "string" ||
        (problem && typeof problem === "object" && "tl" in problem && "en" in problem)
        ? (problem as ToastText)
        : friendlyError(problem),
    ),
};

export const dismissToast = (id: number) =>
  publish(items.filter((item) => item.id !== id));

export function useToasts() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => items,
    () => [],
  );
}
