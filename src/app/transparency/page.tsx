import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/pages/PlaceholderPage";

export const metadata: Metadata = {
  title: "Transparency — SK Barangay Bacungan",
  description: "Plans, budgets, and reports of the SK will be found here.",
};

export default function TransparencyPage() {
  return (
    <PlaceholderPage
      title={{ tl: "Transparensiya", en: "Transparency" }}
      intro={{
        tl: "Dito makikita ang mga plano, badyet, at ulat ng SK.",
        en: "Plans, budgets, and reports of the SK will be found here.",
      }}
      sections={[
        {
          label: { tl: "Badyet", en: "Budget" },
          body: {
            tl: "Ilalagay pa ang taunang badyet.",
            en: "The annual budget will be added.",
          },
        },
        {
          label: { tl: "Mga Ulat", en: "Reports" },
          body: {
            tl: "Ilalagay pa ang mga ulat pinansyal.",
            en: "Financial reports will be added.",
          },
        },
        {
          label: { tl: "Mga Resolusyon", en: "Resolutions" },
          body: {
            tl: "Ilalagay pa ang mga resolusyon.",
            en: "Resolutions will be added.",
          },
        },
      ]}
    />
  );
}
