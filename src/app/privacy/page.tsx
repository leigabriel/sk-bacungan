import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/pages/PlaceholderPage";

export const metadata: Metadata = {
  title: "Privacy — SK Barangay Bacungan",
  description: "Privacy policy of the SK Barangay Bacungan website.",
};

export default function PrivacyPage() {
  return (
    <PlaceholderPage
      title="Privacy"
      intro={{
        tl: "Simpleng patakaran sa privacy. Burador pa ito.",
        en: "A simple privacy policy. This is a draft.",
      }}
      sections={[
        {
          label: "What we collect",
          body: {
            tl: "Walang ipinapadala o iniimbak ang login at register form sa ngayon. Ang napiling wika lamang ang itinatabi sa iyong browser.",
            en: "The login and register forms do not send or store anything yet. Only your language choice is saved in your browser.",
          },
        },
        {
          label: "When accounts open",
          body: {
            tl: "Ia-update ang patakarang ito alinsunod sa Data Privacy Act of 2012 bago mangolekta ng anumang impormasyon.",
            en: "This policy will be updated under the Data Privacy Act of 2012 before any information is collected.",
          },
        },
        {
          label: "Questions",
          body: {
            tl: "Lumapit sa opisina ng SK Barangay Bacungan.",
            en: "Ask at the SK Barangay Bacungan office.",
          },
        },
      ]}
    />
  );
}
