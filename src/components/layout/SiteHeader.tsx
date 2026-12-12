"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { T } from "@/components/T";
import { navigation } from "@/data/navigation";
import { setLanguage, useLanguage } from "@/lib/language";

export function SiteHeader() {
  const pathname = usePathname();
  const isEnglish = useLanguage() === "en";
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = isEnglish ? "en" : "fil";
    // Text length differs per language, so scroll positions need a re-measure.
    ScrollTrigger.refresh();
  }, [isEnglish]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setIsOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  const renderLinks = (numbered: boolean) =>
    navigation.map((item, index) => {
      const active = pathname === item.href;

      return (
        <Link
          key={item.href}
          href={item.href}
          className={active ? "is-active" : undefined}
          aria-current={active ? "page" : undefined}
          onClick={() => setIsOpen(false)}
        >
          {numbered && <small>{String(index + 1).padStart(2, "0")}</small>}
          <T tl={item.tl} en={item.en} />
          {numbered && <span aria-hidden="true">↗</span>}
        </Link>
      );
    });

  return (
    <header ref={headerRef} className="site-header">
      <Link className="site-brand" href="/" onClick={() => setIsOpen(false)}>
        SK Bacungan
      </Link>

      <nav className="primary-navigation" aria-label="Main navigation">
        {renderLinks(false)}
      </nav>

      <div className="header-actions">
        <button
          type="button"
          className="language-toggle"
          onClick={() => setLanguage(isEnglish ? "tl" : "en")}
          aria-label={isEnglish ? "Lumipat sa Filipino" : "Switch to English"}
        >
          {isEnglish ? "FL" : "EN"}
        </button>

        <Link
          className="login-link"
          href="/login"
          onClick={() => setIsOpen(false)}
        >
          Login
        </Link>

        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label="Menu"
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <nav
        id="mobile-menu"
        className={`mobile-menu${isOpen ? " is-open" : ""}`}
        aria-label="Mobile navigation"
      >
        {renderLinks(true)}
      </nav>
    </header>
  );
}
