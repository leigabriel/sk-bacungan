"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Grid, Login } from "reicon-react";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ContactButton } from "@/components/ui/ContactButton";
import { navigation } from "@/data/navigation";
import {
  setLanguage,
  useDocumentLanguage,
  useLanguage,
} from "@/lib/language";
import { useSession } from "@/lib/session";

export function SiteHeader() {
  const pathname = usePathname();
  const language = useLanguage();
  const isEnglish = language === "en";
  const { profile } = useSession();
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useDocumentLanguage(language);

  useEffect(() => {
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
      const isActive = item.href === pathname;
      const content = (
        <>
          {numbered && <small>{String(index + 1).padStart(2, "0")}</small>}
          {item.label}
          {numbered && <span aria-hidden="true">↗</span>}
        </>
      );

      if (!item.href) {
        return (
          <ContactButton key={item.label} onOpen={() => setIsOpen(false)}>
            {content}
          </ContactButton>
        );
      }

      return (
        <Link
          key={item.label}
          href={item.href}
          onClick={() => setIsOpen(false)}
          className={isActive ? "is-active" : undefined}
          aria-current={isActive ? "page" : undefined}
        >
          {content}
        </Link>
      );
    });

  const languageButton = (
    <button
      type="button"
      className="language-toggle"
      onClick={() => setLanguage(isEnglish ? "tl" : "en")}
      aria-label={isEnglish ? "Lumipat sa Filipino" : "Switch to English"}
    >
      {isEnglish ? "FL" : "EN"}
    </button>
  );

  // Signed-in people get their dashboard where Login was.
  const loginLink = profile ? (
    <Link
      className="login-link"
      href={profile.role === "admin" ? "/admin" : "/dashboard"}
      onClick={() => setIsOpen(false)}
    >
      <Grid size={18} aria-hidden="true" />
      Dashboard
    </Link>
  ) : (
    <Link className="login-link" href="/login" onClick={() => setIsOpen(false)}>
      <Login size={18} aria-hidden="true" />
      Login
    </Link>
  );

  return (
    <header ref={headerRef} className="site-header">
      <Link className="site-brand" href="/" onClick={() => setIsOpen(false)}>
        SK Bacungan
      </Link>

      <nav className="primary-navigation" aria-label="Main navigation">
        {renderLinks(false)}
      </nav>

      <div className="header-actions">
        {languageButton}
        {loginLink}
      </div>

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

      <div id="mobile-menu" className={`mobile-menu${isOpen ? " is-open" : ""}`}>
        <nav className="mobile-menu-links" aria-label="Mobile navigation">
          {renderLinks(true)}
        </nav>
        <div className="mobile-menu-actions">
          {languageButton}
          {loginLink}
        </div>
      </div>
    </header>
  );
}
