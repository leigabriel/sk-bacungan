import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/pages/PlaceholderPage";

export const metadata: Metadata = {
  title: "Terms — SK Barangay Bacungan",
  description: "Terms of use of the SK Barangay Bacungan website.",
};

export default function TermsPage() {
  return (
    <PlaceholderPage
      title="Terms"
      intro={{
        tl: "Simpleng tuntunin sa paggamit ng website na ito. Burador pa ito.",
        en: "Simple terms for using this website. This is a draft.",
      }}
      sections={[
        {
          label: "Using the site",
          body: {
            tl: "Gamitin ang website nang may paggalang at sa legal na paraan. Huwag subukang sirain o abusuhin ito.",
            en: "Use the website respectfully and lawfully. Do not try to damage or misuse it.",
          },
        },
        {
          label: "Accounts",
          body: {
            tl: "Hindi pa bukas ang mga account. Ipapaalam ang mga patakaran bago ito buksan.",
            en: "Accounts are not open yet. Rules for them will be posted before they open.",
          },
        },
        {
          label: "Content",
          body: {
            tl: "Maaaring magbago ang nilalaman. Kumpirmahin ang mahahalagang detalye sa opisina ng SK.",
            en: "Content may change. Confirm important details with the SK office.",
          },
        },
      ]}
    />
  );
}
