import type { Text } from "@/data/types";

type LegalDocument = {
  title: string;
  intro: Text;
  sections: { label: string; body: Text }[];
};

export const legal = {
  terms: {
    title: "Terms",
    intro: {
      tl: "Simpleng tuntunin sa paggamit ng website na ito. Burador pa ito.",
      en: "Simple terms for using this website. This is a draft.",
    },
    sections: [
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
    ],
  },
  privacy: {
    title: "Privacy Policy",
    intro: {
      tl: "Simpleng patakaran sa privacy. Burador pa ito.",
      en: "A simple privacy policy. This is a draft.",
    },
    sections: [
      {
        label: "What we collect",
        body: {
          tl: "Walang ipinapadala o iniimbak ang mga form sa ngayon. Ang napiling wika lamang ang itinatabi sa iyong browser.",
          en: "The forms do not send or store anything yet. Only your language choice is saved in your browser.",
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
    ],
  },
} satisfies Record<string, LegalDocument>;
