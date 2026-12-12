import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PageMotion } from "@/components/motion/PageMotion";
import { HeroWord } from "@/components/pages/HeroWord";
import { T } from "@/components/T";

type Text = { tl: string; en: string };

type PlaceholderPageProps = {
  title: Text;
  intro: Text;
  sections: { label: Text; body: Text }[];
};

/** Temporary page that follows the About page layout. */
export function PlaceholderPage({
  title,
  intro,
  sections,
}: PlaceholderPageProps) {
  return (
    <main className="about-page">
      <SiteHeader />
      <PageMotion />

      <section className="about-hero" aria-labelledby="page-title" data-intro>
        <p className="about-kicker">Sangguniang Kabataan</p>
        <HeroWord id="page-title" {...title} />
        <div className="about-rule" />
        <p className="about-hero-sub">
          <T {...intro} />
        </p>
      </section>

      <section className="about-intro" data-reveal-group>
        {sections.map((section) => (
          <div className="about-col" key={section.label.en}>
            <p className="about-col-label">
              <T {...section.label} />
            </p>
            <p>
              <T {...section.body} />
            </p>
          </div>
        ))}
      </section>

      <SiteFooter />
    </main>
  );
}
