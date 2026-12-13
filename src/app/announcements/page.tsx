import type { Metadata } from "next";
import { PageShell } from "@/components/pages/PageShell";
import { Announcements } from "@/components/public/Announcements";

export const metadata: Metadata = {
  title: "Announcement — SK Barangay Bacungan",
  description: "Announcements and events of SK Barangay Bacungan.",
};

export default function AnnouncementsPage() {
  return (
    <PageShell>
      <h1 className="sr-only">Announcements and events</h1>
      <Announcements />
    </PageShell>
  );
}
