import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/pages/PlaceholderPage";

export const metadata: Metadata = {
  title: "Login — SK Barangay Bacungan",
  description: "Hindi pa bukas ang mga account.",
};

export default function LoginPage() {
  return (
    <PlaceholderPage
      title={{ tl: "Login", en: "Login" }}
      intro={{
        tl: "Hindi pa bukas ang mga account.",
        en: "Accounts are not open yet.",
      }}
      sections={[
        {
          label: { tl: "Paalala", en: "Note" },
          body: {
            tl: "Pansamantalang pahina ito. Hindi kailangang mag-sign in upang mabasa ang website.",
            en: "This is a temporary page. You do not need to sign in to read the website.",
          },
        },
      ]}
    />
  );
}
