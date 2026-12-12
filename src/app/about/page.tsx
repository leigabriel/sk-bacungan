import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageMotion } from "@/components/motion/PageMotion";
import { AboutMotion } from "@/components/motion/AboutMotion";

export const metadata: Metadata = {
  title: "About — SK Barangay Bacungan",
  description:
    "About the Sangguniang Kabataan of Barangay Bacungan, Naujan, Oriental Mindoro.",
};

const capabilities = [
  "Education",
  "Health",
  "Sports",
  "Environment",
  "Leadership",
  "Livelihood",
  "Peace and Safety",
  "Inclusion",
  "Good Governance",
  "Volunteerism",
  "Culture and Arts",
  "Digital Skills",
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
        <h1 className="about-hero-word" id="about-title">
          About
        </h1>
        <div className="about-rule" />
        <p className="about-hero-sub">
          The Sangguniang Kabataan of Barangay Bacungan is the elected youth
          council of our community in Naujan, Oriental Mindoro.
        </p>
      </section>

      {/* Intro — three columns, small text */}
      <section className="about-intro" aria-label="About SK Bacungan">
        <div className="about-col">
          <p className="about-col-label">Who we are — 01 / 03</p>
          <p>
            We are young leaders chosen by the youth of Barangay Bacungan to
            represent them in local government.
          </p>
          <p>
            The council has a chairperson and seven members, supported by a
            secretary and a treasurer.
          </p>
        </div>
        <div className="about-col">
          <p className="about-col-label">How we work — 02 / 03</p>
          <p>
            We consult the Katipunan ng Kabataan, plan youth programs, set a
            budget for them, and carry them out with the community.
          </p>
          <p>
            Plans follow the Comprehensive Barangay Youth Development Plan and
            the Annual Barangay Youth Investment Program.
          </p>
        </div>
        <div className="about-col">
          <p className="about-col-label">Why it matters — 03 / 03</p>
          <p>
            Young people have their own needs and ideas. The SK makes sure they
            are part of the decisions that shape the barangay.
          </p>
          <p>
            If you are between 15 and 30 and live in Bacungan, this council is
            for you.
          </p>
        </div>
      </section>

      {/* Focus areas — large list */}
      <section className="about-services" aria-labelledby="about-services-title">
        <h2 className="about-section-label" id="about-services-title">
          What we care about
        </h2>
        <p className="about-capabilities">
          {capabilities.map((capability, index) => (
            <span className="about-capability" key={capability}>
              {capability}
              {index < capabilities.length - 1 ? ", " : ""}
            </span>
          ))}
        </p>
        <aside className="about-note">
          Have an idea or a concern? Talk to any SK official or join the next
          Katipunan ng Kabataan assembly.
        </aside>
      </section>

      {/* Values — four small columns */}
      <section className="about-values" aria-labelledby="about-values-title">
        <h2 className="about-section-label" id="about-values-title">
          What guides us
        </h2>
        <div className="about-values-grid">
          <div className="about-value">
            <h3>
              <span>Service.</span>
            </h3>
            <p>We put the needs of the youth and the community first.</p>
          </div>
          <div className="about-value">
            <h3>
              <span>Transparency.</span>
            </h3>
            <p>
              Youth funds belong to the community, so plans and spending should
              be open for everyone to see.
            </p>
          </div>
          <div className="about-value">
            <h3>
              <span>Inclusion.</span>
            </h3>
            <p>
              Every young person has a place, whether studying, working, or
              looking for a next step.
            </p>
          </div>
          <div className="about-value">
            <h3>
              <span>Unity.</span>
            </h3>
            <p>Bayanihan gets more done than any one person can alone.</p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
