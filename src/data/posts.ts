import type { Text } from "@/data/types";

export type Post = { title: string; excerpt: Text; body: Text[] };

export const posts: Post[] = [
  {
    title: "Why Your Voice Matters",
    excerpt: {
      tl: "Halimbawa: kung paano makalalahok ang bawat kabataan sa mga desisyon ng barangay.",
      en: "Sample: how every young person can take part in barangay decisions.",
    },
    body: [
      {
        tl: "Ang mga plano para sa kabataan ay mas mahusay kapag ang kabataan mismo ang nagsasabi ng kanilang pangangailangan.",
        en: "Plans for the youth are better when young people say what they need.",
      },
      {
        tl: "Dumalo sa pagtitipon ng Katipunan ng Kabataan, magtanong, at magmungkahi.",
        en: "Attend the Katipunan ng Kabataan assembly, ask questions, and suggest ideas.",
      },
    ],
  },
  {
    title: "Getting Ready for Typhoon Season",
    excerpt: {
      tl: "Halimbawa: mga simpleng paraan upang makatulong ang kabataan sa paghahanda sa sakuna.",
      en: "Sample: simple ways the youth can help prepare for disasters.",
    },
    body: [
      {
        tl: "Alamin ang lugar ng paglikas at ihanda ang mga pangunahing gamit ng pamilya.",
        en: "Know the evacuation site and prepare your family's basic supplies.",
      },
      {
        tl: "Sundin ang mga abiso ng barangay at tumulong lamang kung ligtas.",
        en: "Follow barangay advisories and help only when it is safe.",
      },
    ],
  },
  {
    title: "Learning Beyond the Classroom",
    excerpt: {
      tl: "Halimbawa: mga kasanayang maaaring matutunan sa pagboboluntaryo sa komunidad.",
      en: "Sample: skills you can learn by volunteering in the community.",
    },
    body: [
      {
        tl: "Sa pagboboluntaryo, natututo kang makipagtulungan, magplano, at mamuno.",
        en: "Volunteering teaches you to work with others, to plan, and to lead.",
      },
    ],
  },
];
