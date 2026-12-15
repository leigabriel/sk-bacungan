"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Search } from "reicon-react";
import type { AdminSection } from "@/components/admin/sections";

/** Jump to an admin page by name. Press "/" anywhere to start typing. */
export function AdminSearch({ sections }: { sections: AdminSection[] }) {
  const router = useRouter();
  const listId = useId();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const term = query.trim().toLowerCase();
  const matches = term
    ? sections.filter((item) =>
        `${item.label} ${item.blurb}`.toLowerCase().includes(term),
      )
    : [];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.closest("input, textarea, select, [contenteditable]") !== null;
      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        input.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const go = (href: string) => {
    setQuery("");
    setOpen(false);
    input.current?.blur();
    router.push(href);
  };

  return (
    <div
      className="admin-search"
      ref={box}
      onBlur={(event) => {
        if (!box.current?.contains(event.relatedTarget as Node)) setOpen(false);
      }}
    >
      <Search size={18} aria-hidden="true" />
      <input
        ref={input}
        type="search"
        value={query}
        placeholder="Search pages…"
        aria-label="Search admin pages"
        aria-controls={listId}
        aria-expanded={open && term !== ""}
        role="combobox"
        autoComplete="off"
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((value) => Math.min(value + 1, matches.length - 1));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((value) => Math.max(value - 1, 0));
          } else if (event.key === "Enter" && matches[active]) {
            event.preventDefault();
            go(matches[active].href);
          } else if (event.key === "Escape") {
            setQuery("");
            input.current?.blur();
          }
        }}
      />
      <kbd aria-hidden="true">/</kbd>
      {open && term !== "" && (
        <ul className="admin-search-results" id={listId} role="listbox">
          {matches.length === 0 && <li className="is-empty">No matching page.</li>}
          {matches.map((item, index) => (
            <li key={item.href} role="option" aria-selected={index === active}>
              <Link
                href={item.href}
                className={index === active ? "is-active" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  go(item.href);
                }}
              >
                <item.Icon size={18} aria-hidden="true" />
                <span>
                  {item.label}
                  <small>{item.blurb}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
