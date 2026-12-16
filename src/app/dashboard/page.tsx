import type { Metadata } from "next";
import { AccountShell } from "@/components/resident/AccountShell";

export const metadata: Metadata = {
  title: "My account — SK Barangay Bacungan",
  robots: { index: false },
};

export default function DashboardPage() {
  return <AccountShell />;
}
