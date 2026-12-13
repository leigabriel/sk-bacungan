import type { Metadata } from "next";
import { HeroWord } from "@/components/pages/HeroWord";
import { PageShell } from "@/components/pages/PageShell";
import { PlaceholderNote } from "@/components/pages/PlaceholderNote";
import { RecordTable } from "@/components/pages/RecordTable";
import { T } from "@/components/T";

export const metadata: Metadata = {
  title: "Transparency — SK Barangay Bacungan",
  description: "Plans, budgets, and reports of SK Barangay Bacungan.",
};

const documents = [
  { name: "Annual Budget", category: "Budget" },
  { name: "Annual Barangay Youth Investment Program", category: "Plan" },
  { name: "Comprehensive Barangay Youth Development Plan", category: "Plan" },
  { name: "Quarterly Financial Report — Q1", category: "Report" },
  { name: "Quarterly Financial Report — Q2", category: "Report" },
  { name: "Quarterly Financial Report — Q3", category: "Report" },
  { name: "Quarterly Financial Report — Q4", category: "Report" },
  { name: "SK Resolutions", category: "Resolution" },
  { name: "Minutes of Meetings", category: "Record" },
  { name: "Accomplishment Report", category: "Report" },
];

export default function TransparencyPage() {
  return (
    <PageShell>
      <section className="about-hero" data-intro>
        <p className="about-kicker">Sangguniang Kabataan</p>
        <HeroWord id="page-title" text="Transparency" />
        <div className="about-rule" />
      </section>

      <RecordTable
        caption="SK documents"
        columns={["Document", "Category", "Status", "Year"]}
        rows={documents.map((document) => ({
          key: document.name,
          cells: [
            document.name,
            document.category,
            <T key="status" tl="Hindi pa nailalathala" en="Not yet posted" />,
            "—",
          ],
        }))}
      />
      <PlaceholderNote />
    </PageShell>
  );
}
