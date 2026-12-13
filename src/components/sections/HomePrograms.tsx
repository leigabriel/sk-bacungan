import { T } from "@/components/T";

const programs = [
  {
    title: "Education",
    description: {
      tl: "Suporta sa pag-aaral, pagsasanay sa kasanayan, at mga gawaing tumutulong sa kabataan na manatili sa paaralan at umunlad.",
      en: "Learning support, skills training, and activities that help young people stay in school and grow.",
    },
    accent: "linear-gradient(145deg, #ff9a9a, #c7a6e8 55%, #9dbdff)",
  },
  {
    title: "Health and Sports",
    description: {
      tl: "Isports at kamalayang pangkalusugan na nagbubuklod sa kabataan at nagpapanatili sa kanilang aktibo.",
      en: "Sports, wellness, and health awareness that bring the youth together and keep them active.",
    },
    accent: "linear-gradient(145deg, #ffc0c0, #d9c4f0 46%, #adc8ff)",
  },
  {
    title: "Environment",
    description: {
      tl: "Paglilinis, pagtatanim ng puno, at kahandaan sa sakuna para sa mas ligtas at luntiang barangay.",
      en: "Clean-up drives, tree planting, and disaster readiness for a safer, greener barangay.",
    },
    accent: "linear-gradient(155deg, #b4ccff, #d6c2ee 50%, #ffc4c4)",
  },
  {
    title: "Active Citizenship",
    description: {
      tl: "Mga pagpupulong ng kabataan, pagboboluntaryo, at pamumuno na nagbibigay sa kabataan ng bahagi sa mga lokal na desisyon.",
      en: "Youth assemblies, volunteering, and leadership that give the youth a part in local decisions.",
    },
    accent: "linear-gradient(145deg, #ff8f8f, #e6a6c4 40%, #8fb0ff)",
  },
];

export function HomePrograms() {
  return (
    <section
      id="programs"
      className="home-programs"
      aria-labelledby="programs-title"
    >
      <header className="section-head" data-reveal>
        <div>
          <p className="section-kicker">
            Areas of focus
          </p>
          <h2 className="section-title" id="programs-title">
            Programs
          </h2>
        </div>
        <p className="section-lede">
          <T
            tl="Maraming bahagi ng buhay ang saklaw ng pag-unlad ng kabataan. Dito makatutulong ang SK sa kabataan ng Bacungan."
            en="Youth development covers many parts of life. These are the areas where the SK can help the youth of Bacungan."
          />
        </p>
      </header>

      <div className="program-grid" data-reveal-group>
        {programs.map((program, index) => (
          <article key={program.title}>
            <div
              className="program-visual"
              style={{ background: program.accent }}
              aria-hidden="true"
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
            </div>
            <h3 className="program-title">
              {program.title}
            </h3>
            <p className="program-description">
              <T {...program.description} />
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
