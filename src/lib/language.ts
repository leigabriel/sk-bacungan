import { useEffect, useSyncExternalStore } from "react";

export type Language = "tl" | "en";

const STORAGE_KEY = "sk-language";
const listeners = new Set<() => void>();
let current: Language | undefined;

function getSnapshot(): Language {
  if (current) return current;
  try {
    current = localStorage.getItem(STORAGE_KEY) === "tl" ? "tl" : "en";
  } catch {
    current = "en";
  }
  return current;
}

function getServerSnapshot(): Language {
  return "en";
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

/** Keeps <html lang> in step with the language of the page content. */
export function useDocumentLanguage(language: Language) {
  useEffect(() => {
    document.documentElement.lang = language === "tl" ? "fil" : "en";
  }, [language]);
}
