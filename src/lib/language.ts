import { useSyncExternalStore } from "react";

export type Language = "tl" | "en";

const STORAGE_KEY = "sk-language";
const listeners = new Set<() => void>();
let current: Language | undefined;

function getSnapshot(): Language {
  if (current) return current;
  try {
    current = localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "tl";
  } catch {
    current = "tl";
  }
  return current;
}

function getServerSnapshot(): Language {
  return "tl";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setLanguage(language: Language) {
  current = language;
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Storage can be blocked; the choice then lasts until the page reloads.
  }
  listeners.forEach((listener) => listener());
}

export function useLanguage(): Language {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
