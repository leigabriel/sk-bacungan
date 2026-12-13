import type { Metadata } from "next";
import { HeroWord } from "@/components/pages/HeroWord";
import { PageShell } from "@/components/pages/PageShell";
import { PlaceholderNote } from "@/components/pages/PlaceholderNote";
import { DocumentsTable } from "@/components/lists/DocumentsTable";

export const metadata: Metadata = {
  title: "Transparency — SK Barangay Bacungan",
  description: "Plans, budgets, and reports of SK Barangay Bacungan.",
};

export default function TransparencyPage() {
  return (
    <PageShell>
      <section className="about-hero hero-gradient" data-intro>
        <p className="about-kicker">Sangguniang Kabataan</p>
        <HeroWord id="page-title" text="Transparency" />
        <div className="about-rule" />
      </section>

      <DocumentsTable />
      <PlaceholderNote />
    </PageShell>
  );
}
