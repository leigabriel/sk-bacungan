import type { Metadata } from "next";
import { HeroWord } from "@/components/pages/HeroWord";
import { PageShell } from "@/components/pages/PageShell";
import { OfficialsList } from "@/components/public/OfficialsList";

export const metadata: Metadata = {
  title: "Officials — SK Barangay Bacungan",
  description: "Officials of the Sangguniang Kabataan of Barangay Bacungan.",
};

export default function OfficialsPage() {
  return (
    <PageShell>
      <section className="about-hero hero-gradient" data-intro>
        <p className="about-kicker">Sangguniang Kabataan</p>
        <HeroWord id="page-title" text="Officials" />
        <div className="about-rule" />
      </section>

      <OfficialsList />
    </PageShell>
  );
}
