import type { Text } from "@/data/types";

export type YouthEvent = {
  name: string;
  body: Text;
  tags: Text[];
};

export const upcomingEvents: YouthEvent[] = [
  {
    name: "Katipunan ng Kabataan Assembly",
    body: {
      tl: "Halimbawa: pagtitipon ng kabataan upang talakayin ang mga plano at marinig ang mga mungkahi.",
      en: "Sample: a youth gathering to discuss plans and hear suggestions.",
    },
    tags: [{ tl: "Pagpupulong", en: "Assembly" }],
  },
  {
    name: "Barangay Youth Sports Fest",
    body: {
      tl: "Halimbawa: mga palarong pampalakasan para sa kabataan ng Bacungan.",
      en: "Sample: sports games for the youth of Bacungan.",
    },
    tags: [
      { tl: "Isports", en: "Sports" },
      { tl: "Kalusugan", en: "Health" },
    ],
  },
  {
    name: "Community Clean-up Drive",
    body: {
      tl: "Halimbawa: sama-samang paglilinis ng mga daan at pampublikong lugar.",
      en: "Sample: cleaning the roads and public places together.",
    },
    tags: [{ tl: "Kalikasan", en: "Environment" }],
  },
];

export const pastEvents: YouthEvent[] = [
  {
    name: "Youth Leadership Seminar",
    body: {
      tl: "Halimbawa: pagsasanay sa pamumuno para sa mga kabataang boluntaryo.",
      en: "Sample: leadership training for youth volunteers.",
    },
    tags: [{ tl: "Pagsasanay", en: "Training" }],
  },
];
