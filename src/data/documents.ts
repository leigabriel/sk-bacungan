import type { Text } from "@/data/types";

export type SkDocument = { name: string; category: string; about: Text };

const quarterly: Text = {
  tl: "Ulat ng natanggap at nagastos na pondo sa loob ng tatlong buwan.",
  en: "Report of funds received and spent over three months.",
};

export const documents: SkDocument[] = [
  {
    name: "Annual Budget",
    category: "Budget",
    about: {
      tl: "Nakaplanong paggastos ng pondo ng SK sa isang taon.",
      en: "Planned spending of SK funds for one year.",
    },
  },
  {
    name: "Annual Barangay Youth Investment Program",
    category: "Plan",
    about: {
      tl: "Listahan ng mga programa at proyekto para sa kabataan sa loob ng isang taon.",
      en: "List of youth programs and projects for one year.",
    },
  },
  {
    name: "Comprehensive Barangay Youth Development Plan",
    category: "Plan",
    about: {
      tl: "Tatlong taong plano sa pag-unlad ng kabataan ng barangay.",
      en: "Three-year plan for youth development in the barangay.",
    },
  },
  ...[1, 2, 3, 4].map((quarter) => ({
    name: `Quarterly Financial Report — Q${quarter}`,
    category: "Report",
    about: quarterly,
  })),
  {
    name: "SK Resolutions",
    category: "Resolution",
    about: {
      tl: "Mga pormal na desisyong inaprubahan ng konseho.",
      en: "Formal decisions approved by the council.",
    },
  },
  {
    name: "Minutes of Meetings",
    category: "Record",
    about: {
      tl: "Tala ng mga napag-usapan at napagkasunduan sa mga pulong.",
      en: "Record of what was discussed and agreed in meetings.",
    },
  },
  {
    name: "Accomplishment Report",
    category: "Report",
    about: {
      tl: "Buod ng mga natapos na programa at proyekto.",
      en: "Summary of completed programs and projects.",
    },
  },
];
