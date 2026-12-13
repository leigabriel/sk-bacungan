import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PageMotion } from "@/components/motion/PageMotion";

/** Header, motion, and footer shared by the inner pages. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <main className="about-page">
      <SiteHeader />
      <PageMotion />
      {children}
      <SiteFooter />
    </main>
  );
}
