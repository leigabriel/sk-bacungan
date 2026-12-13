import Link from "next/link";
import { T } from "@/components/T";
import { PixelMark } from "@/components/visual/PixelMark";

const links = [
  {
    href: "/about",
    title: "About Us",
    body: {
      tl: "Kilalanin ang Sangguniang Kabataan ng Barangay Bacungan at ang aming gabay.",
      en: "Get to know the Sangguniang Kabataan of Barangay Bacungan and what guides us.",
    },
  },
  {
    href: "/transparency",
    title: "Transparency",
    body: {
      tl: "Dito ilalathala ang mga badyet, plano, at ulat ng SK.",
      en: "SK budgets, plans, and reports will be posted here.",
    },
  },
  {
    href: "/blogs",
    title: "Blogs",
    body: {
      tl: "Mga kuwento at paalala para sa kabataan ng Bacungan.",
      en: "Stories and reminders for the youth of Bacungan.",
    },
  },
];

export function HomeAbout() {
  return (
    <section className="home-about" aria-labelledby="home-about-title">
      <header data-reveal>
        <PixelMark className="home-about-mark" />
        <h2 className="section-title" id="home-about-title">
          Sangguniang Kabataan Barangay Bacungan
        </h2>
        <p>
          <T
            tl="Binibigyan ng Sangguniang Kabataan ng boses ang mga kabataan sa kanilang barangay. Nagpaplano at nagpapatupad kami ng mga programa para sa kabataan, at nakikipagtulungan sa konseho ng barangay upang marinig ang kanilang pangangailangan."
            en="The Sangguniang Kabataan gives young people a voice in their barangay. We plan and carry out youth programs, and we work with the barangay council so that the needs of the youth are heard."
          />
        </p>
      </header>

      <div className="home-about-links" data-reveal-group>
        {links.map((link) => (
          <Link href={link.href} key={link.href}>
            <h3>
              {link.title} <span aria-hidden="true">↗</span>
            </h3>
            <p>
              <T {...link.body} />
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
