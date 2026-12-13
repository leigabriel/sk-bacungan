import type { Metadata } from "next";
import { PageShell } from "@/components/pages/PageShell";
import { Blogs } from "@/components/public/Blogs";

export const metadata: Metadata = {
  title: "Blogs — SK Barangay Bacungan",
  description: "Stories from the youth of Barangay Bacungan.",
};

export default function BlogsPage() {
  return (
    <PageShell>
      <Blogs />
    </PageShell>
  );
}
