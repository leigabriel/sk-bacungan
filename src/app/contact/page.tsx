import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/pages/PlaceholderPage";

export const metadata: Metadata = {
  title: "Kontak — SK Barangay Bacungan",
  description: "Paano makipag-ugnayan sa SK Barangay Bacungan.",
};

export default function ContactPage() {
  return (
    <PlaceholderPage
      title={{ tl: "Kontak", en: "Contact" }}
      intro={{
        tl: "Paano makipag-ugnayan sa SK Barangay Bacungan.",
        en: "How to reach SK Barangay Bacungan.",
      }}
      sections={[
        {
          label: { tl: "Lokasyon", en: "Location" },
          body: {
            tl: "Barangay Bacungan, Naujan, Oriental Mindoro",
            en: "Barangay Bacungan, Naujan, Oriental Mindoro",
          },
        },
        {
          label: { tl: "Email at Telepono", en: "Email and Phone" },
          body: {
            tl: "Ilalagay pa.",
            en: "To be added.",
          },
        },
        {
          label: { tl: "Social Media", en: "Social Media" },
          body: {
            tl: "Ilalagay pa.",
            en: "To be added.",
          },
        },
      ]}
    />
  );
}
