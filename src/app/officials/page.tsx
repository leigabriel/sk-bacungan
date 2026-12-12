import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/pages/PlaceholderPage";

export const metadata: Metadata = {
  title: "Mga Opisyal — SK Barangay Bacungan",
  description: "Ang mga opisyal ng Sangguniang Kabataan ng Barangay Bacungan.",
};

export default function OfficialsPage() {
  return (
    <PlaceholderPage
      title={{ tl: "Mga Opisyal", en: "Officials" }}
      intro={{
        tl: "Ang mga opisyal ng Sangguniang Kabataan ng Barangay Bacungan.",
        en: "The officials of the Sangguniang Kabataan of Barangay Bacungan.",
      }}
      sections={[
        {
          label: { tl: "Tagapangulo", en: "Chairperson" },
          body: {
            tl: "Ilalagay pa ang pangalan.",
            en: "Name to be added.",
          },
        },
        {
          label: { tl: "SK Kagawad", en: "SK Kagawad" },
          body: {
            tl: "Ilalagay pa ang mga pangalan.",
            en: "Names to be added.",
          },
        },
        {
          label: { tl: "Kalihim at Ingat-Yaman", en: "Secretary and Treasurer" },
          body: {
            tl: "Ilalagay pa ang mga pangalan.",
            en: "Names to be added.",
          },
        },
      ]}
    />
  );
}
