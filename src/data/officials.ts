import type { Text } from "@/data/types";

export type Official = { position: string; duties: Text };

const kagawadDuties: Text = {
  tl: "Nagmumungkahi at sumusuporta sa mga programa at resolusyon para sa kabataan.",
  en: "Proposes and supports youth programs and resolutions.",
};

export const officials: Official[] = [
  {
    position: "SK Chairperson",
    duties: {
      tl: "Namumuno sa SK, nangangasiwa sa mga pulong, at kasapi ng Sangguniang Barangay.",
      en: "Leads the SK, presides over its meetings, and sits in the Sangguniang Barangay.",
    },
  },
  ...Array.from({ length: 7 }, (_, index) => ({
    position: `SK Kagawad ${index + 1}`,
    duties: kagawadDuties,
  })),
  {
    position: "SK Secretary",
    duties: {
      tl: "Nag-iingat ng mga tala, katitikan, at dokumento ng konseho.",
      en: "Keeps the records, minutes, and documents of the council.",
    },
  },
  {
    position: "SK Treasurer",
    duties: {
      tl: "Nangangalaga sa pondo ng SK at sa mga talaang pinansyal.",
      en: "Looks after SK funds and keeps the financial records.",
    },
  },
];
