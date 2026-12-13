import { HeroWord } from "@/components/pages/HeroWord";
import { PageShell } from "@/components/pages/PageShell";
import { T } from "@/components/T";

type Text = { tl: string; en: string };

type PlaceholderPageProps = {
  title: string;
  intro: Text;
  sections: { label: string; body: Text }[];
};

/** Text page that follows the About page layout. */
export function PlaceholderPage({
  title,
  intro,
  sections,
}: PlaceholderPageProps) {
  return (
    <PageShell>
      <section className="about-hero" aria-labelledby="page-title" data-intro>
        <p className="about-kicker">Sangguniang Kabataan</p>
        <HeroWord id="page-title" text={title} />
        <div className="about-rule" />
        <p className="about-hero-sub">
          <T {...intro} />
        </p>
      </section>

      <section className="about-intro" data-reveal-group>
        {sections.map((section) => (
          <div className="about-col" key={section.label}>
            <p className="about-col-label">{section.label}</p>
            <p>
              <T {...section.body} />
            </p>
          </div>
        ))}
      </section>
    </PageShell>
  );
}
