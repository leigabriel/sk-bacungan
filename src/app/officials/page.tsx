import type { Metadata } from "next";
import { HeroWord } from "@/components/pages/HeroWord";
import { PageShell } from "@/components/pages/PageShell";
import { PlaceholderNote } from "@/components/pages/PlaceholderNote";
import { RecordTable } from "@/components/pages/RecordTable";
import { T } from "@/components/T";

export const metadata: Metadata = {
  title: "Officials — SK Barangay Bacungan",
  description: "Officials of the Sangguniang Kabataan of Barangay Bacungan.",
};

const positions = [
  "SK Chairperson",
  ...Array.from({ length: 7 }, (_, index) => `SK Kagawad ${index + 1}`),
  "SK Secretary",
  "SK Treasurer",
];

export default function OfficialsPage() {
  return (
    <PageShell>
      <section className="about-hero" data-intro>
        <p className="about-kicker">Sangguniang Kabataan</p>
        <HeroWord id="page-title" text="Officials" />
        <div className="about-rule" />
      </section>

      <RecordTable
        caption="SK officials"
        columns={["Name", "Position", "Committee", "Term"]}
        rows={positions.map((position) => ({
          key: position,
          cells: [
            <T key="name" tl="Pangalan ng opisyal" en="Name of official" />,
            position,
            <T key="committee" tl="Itatalaga pa" en="To be assigned" />,
            "—",
          ],
        }))}
      />
      <PlaceholderNote />
    </PageShell>
  );
}
