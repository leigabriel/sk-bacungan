"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle, CloseCircle, Xmark } from "reicon-react";
import { useLanguage } from "@/lib/language";
import {
  dismissToast,
  useToasts,
  type ToastItem,
  type ToastText,
} from "@/lib/toast";

const lifetime = { success: 4000, error: 6500 } as const;

function Message({ item }: { item: ToastItem }) {
  const language = useLanguage();
  const [paused, setPaused] = useState(false);
  const text = (value: ToastText) =>
    typeof value === "string" ? value : value[language];

  // The message stays while the pointer is over it.
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => dismissToast(item.id), lifetime[item.tone]);
    return () => clearTimeout(timer);
  }, [paused, item.id, item.tone]);

  const Icon = item.tone === "success" ? CheckCircle : CloseCircle;

  return (
    <li
      className={`toast is-${item.tone}`}
      role={item.tone === "error" ? "alert" : "status"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className="toast-icon" aria-hidden="true">
        <Icon size={20} />
      </span>
      <p>{text(item.text)}</p>
      <button
        type="button"
        aria-label={language === "en" ? "Dismiss" : "Isara"}
        onClick={() => dismissToast(item.id)}
      >
        <Xmark size={16} aria-hidden="true" />
      </button>
    </li>
  );
}

/**
 * Shows the messages. It sits in the browser's top layer, so it stays above
 * open dialogs; each new message lifts it above the dialog that just opened.
 */
export function Toaster() {
  const items = useToasts();
  const box = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const element = box.current;
    if (!element || typeof element.showPopover !== "function") return;
    try {
      if (!items.length) {
        if (element.matches(":popover-open")) element.hidePopover();
        return;
      }
      if (element.matches(":popover-open")) element.hidePopover();
      element.showPopover();
    } catch {
      // Without popover support the fixed position still shows the messages.
    }
  }, [items.length]);

  return (
    <ul
      ref={box}
      className="toaster"
      popover="manual"
      aria-label="Notifications"
    >
      {items.map((item) => (
        <Message key={item.id} item={item} />
      ))}
    </ul>
  );
}
