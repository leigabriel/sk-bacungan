import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/pages/PlaceholderPage";

export const metadata: Metadata = {
  title: "Announcement — SK Barangay Bacungan",
  description: "News and announcements from SK Barangay Bacungan will be posted here.",
};

export default function AnnouncementsPage() {
  return (
    <PlaceholderPage
      title={{ tl: "Anunsyo", en: "Announcement" }}
      intro={{
        tl: "Dito ilalathala ang mga balita at anunsyo ng SK Barangay Bacungan.",
        en: "News and announcements from SK Barangay Bacungan will be posted here.",
      }}
      sections={[
        {
          label: { tl: "Balita", en: "News" },
          body: {
            tl: "Wala pang nailalathalang balita.",
            en: "No news has been posted yet.",
          },
        },
        {
          label: { tl: "Mga Gawain", en: "Events" },
          body: {
            tl: "Wala pang nakalistang gawain.",
            en: "No events are listed yet.",
          },
        },
        {
          label: { tl: "Mga Paalala", en: "Reminders" },
          body: {
            tl: "Wala pang paalala sa ngayon.",
            en: "There are no reminders for now.",
          },
        },
      ]}
    />
  );
}
