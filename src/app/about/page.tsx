import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { AboutMotion } from "@/components/motion/AboutMotion";
import { PageMotion } from "@/components/motion/PageMotion";
import { HeroWord } from "@/components/pages/HeroWord";
import { T } from "@/components/T";

export const metadata: Metadata = {
  title: "Tungkol sa Amin — SK Barangay Bacungan",
  description:
    "Tungkol sa Sangguniang Kabataan ng Barangay Bacungan, Naujan, Oriental Mindoro.",
};

const columns = [
  {
    label: { tl: "Sino kami — 01 / 03", en: "Who we are — 01 / 03" },
    paragraphs: [
      {
        tl: "Kami ay mga batang lider na pinili ng kabataan ng Barangay Bacungan upang kumatawan sa kanila sa lokal na pamahalaan.",
        en: "We are young leaders chosen by the youth of Barangay Bacungan to represent them in local government.",
      },
      {
        tl: "Binubuo ang konseho ng isang tagapangulo at pitong kagawad, katuwang ang isang kalihim at isang ingat-yaman.",
        en: "The council has a chairperson and seven members, supported by a secretary and a treasurer.",
      },
    ],
  },
  {
    label: { tl: "Paano kami kumikilos — 02 / 03", en: "How we work — 02 / 03" },
    paragraphs: [
      {
        tl: "Kumokonsulta kami sa Katipunan ng Kabataan, nagpaplano ng mga programa, naglalaan ng badyet, at ipinatutupad ang mga ito kasama ang komunidad.",
        en: "We consult the Katipunan ng Kabataan, plan youth programs, set a budget for them, and carry them out with the community.",
      },
      {
        tl: "Sumusunod ang mga plano sa Comprehensive Barangay Youth Development Plan at Annual Barangay Youth Investment Program.",
        en: "Plans follow the Comprehensive Barangay Youth Development Plan and the Annual Barangay Youth Investment Program.",
      },
    ],
  },
  {
    label: { tl: "Bakit mahalaga — 03 / 03", en: "Why it matters — 03 / 03" },
    paragraphs: [
      {
        tl: "May sariling pangangailangan at ideya ang kabataan. Tinitiyak ng SK na kabilang sila sa mga desisyong humuhubog sa barangay.",
        en: "Young people have their own needs and ideas. The SK makes sure they are part of the decisions that shape the barangay.",
      },
      {
        tl: "Kung ikaw ay edad 15 hanggang 30 at nakatira sa Bacungan, para sa iyo ang konsehong ito.",
        en: "If you are between 15 and 30 and live in Bacungan, this council is for you.",
      },
    ],
  },
];

const capabilities = [
  { tl: "Edukasyon", en: "Education" },
  { tl: "Kalusugan", en: "Health" },
  { tl: "Isports", en: "Sports" },
  { tl: "Kalikasan", en: "Environment" },
  { tl: "Pamumuno", en: "Leadership" },
  { tl: "Kabuhayan", en: "Livelihood" },
  { tl: "Kapayapaan at Kaligtasan", en: "Peace and Safety" },
  { tl: "Pagsasama", en: "Inclusion" },
  { tl: "Mabuting Pamamahala", en: "Good Governance" },
  { tl: "Pagboboluntaryo", en: "Volunteerism" },
  { tl: "Kultura at Sining", en: "Culture and Arts" },
  { tl: "Kasanayang Digital", en: "Digital Skills" },
];

const values = [
  {
    name: { tl: "Serbisyo.", en: "Service." },
    body: {
      tl: "Inuuna namin ang pangangailangan ng kabataan at ng komunidad.",
      en: "We put the needs of the youth and the community first.",
    },
  },
  {
    name: { tl: "Katapatan.", en: "Transparency." },
    body: {
      tl: "Pag-aari ng komunidad ang pondo ng kabataan, kaya dapat bukas sa lahat ang mga plano at gastusin.",
      en: "Youth funds belong to the community, so plans and spending should be open for everyone to see.",
    },
  },
  {
    name: { tl: "Pagsasama.", en: "Inclusion." },
    body: {
      tl: "May lugar ang bawat kabataan, nag-aaral man, nagtatrabaho, o naghahanap ng susunod na hakbang.",
      en: "Every young person has a place, whether studying, working, or looking for a next step.",
    },
  },
  {
    name: { tl: "Pagkakaisa.", en: "Unity." },
    body: {
      tl: "Mas marami ang nagagawa ng bayanihan kaysa sa iisang tao.",
      en: "Bayanihan gets more done than any one person can alone.",
    },
  },
];

export default function AboutPage() {
  return (
    <main className="about-page" id="about">
      <SiteHeader />
      <PageMotion />
      <AboutMotion />

      {/* Hero — massive page wordmark, no imagery */}
      <section className="about-hero" aria-labelledby="about-title">
        <p className="about-kicker">Sangguniang Kabataan</p>
        <HeroWord id="about-title" tl="Tungkol" en="About" />
        <div className="about-rule" />
        <p className="about-hero-sub">
          <T
            tl="Ang Sangguniang Kabataan ng Barangay Bacungan ang halal na konseho ng kabataan ng aming komunidad sa Naujan, Oriental Mindoro."
            en="The Sangguniang Kabataan of Barangay Bacungan is the elected youth council of our community in Naujan, Oriental Mindoro."
          />
        </p>
      </section>

      {/* Intro — three columns, small text */}
      <section className="about-intro" aria-label="About SK Bacungan">
        {columns.map((column) => (
          <div className="about-col" key={column.label.en}>
            <p className="about-col-label">
              <T {...column.label} />
            </p>
            {column.paragraphs.map((paragraph) => (
              <p key={paragraph.en}>
                <T {...paragraph} />
              </p>
            ))}
          </div>
        ))}
      </section>

      {/* Focus areas — large list */}
      <section className="about-services" aria-labelledby="about-services-title">
        <h2 className="about-section-label" id="about-services-title">
          <T tl="Ang mahalaga sa amin" en="What we care about" />
        </h2>
        <p className="about-capabilities">
          {capabilities.map((capability, index) => (
            <span className="about-capability" key={capability.en}>
              <T {...capability} />
              {index < capabilities.length - 1 ? ", " : ""}
            </span>
          ))}
        </p>
        <aside className="about-note">
          <T
            tl="May ideya o hinaing? Lumapit sa sinumang opisyal ng SK o dumalo sa susunod na pagpupulong ng Katipunan ng Kabataan."
            en="Have an idea or a concern? Talk to any SK official or join the next Katipunan ng Kabataan assembly."
          />
        </aside>
      </section>

      {/* Values — four small columns */}
      <section className="about-values" aria-labelledby="about-values-title">
        <h2 className="about-section-label" id="about-values-title">
          <T tl="Ang aming gabay" en="What guides us" />
        </h2>
        <div className="about-values-grid">
          {values.map((value) => (
            <div className="about-value" key={value.name.en}>
              <h3>
                <span>
                  <T {...value.name} />
                </span>
              </h3>
              <p>
                <T {...value.body} />
              </p>
            </div>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
