import type { Metadata } from "next";
import { PageShell } from "@/components/pages/PageShell";
import { ResidentDashboard } from "@/components/resident/ResidentDashboard";

export const metadata: Metadata = {
  title: "My account — SK Barangay Bacungan",
  robots: { index: false },
};

export default function DashboardPage() {
  return (
    <PageShell>
      <ResidentDashboard />
    </PageShell>
  );
}
