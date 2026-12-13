import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/pages/PlaceholderPage";

export const metadata: Metadata = {
  title: "Contact — SK Barangay Bacungan",
  description: "How to reach SK Barangay Bacungan.",
};

export default function ContactPage() {
  return (
    <PlaceholderPage
      title="Contact"
      intro={{
        tl: "Paano makipag-ugnayan sa SK Barangay Bacungan.",
        en: "How to reach SK Barangay Bacungan.",
      }}
      sections={[
        {
          label: "Location",
          body: {
            tl: "Barangay Bacungan, Naujan, Oriental Mindoro",
            en: "Barangay Bacungan, Naujan, Oriental Mindoro",
          },
        },
        {
          label: "Email and Phone",
          body: { tl: "Ilalagay pa.", en: "To be added." },
        },
        {
          label: "Social Media",
          body: { tl: "Ilalagay pa.", en: "To be added." },
        },
      ]}
    />
  );
}
