import { T } from "@/components/T";

const programs = [
  {
    title: { tl: "Edukasyon", en: "Education" },
    description: {
      tl: "Suporta sa pag-aaral, pagsasanay sa kasanayan, at mga gawaing tumutulong sa kabataan na manatili sa paaralan at umunlad.",
      en: "Learning support, skills training, and activities that help young people stay in school and grow.",
    },
    accent: "linear-gradient(145deg, #ffd2a0, #ff9ad0 55%, #c9b0ff)",
  },
  {
    title: { tl: "Kalusugan at Isports", en: "Health and Sports" },
    description: {
      tl: "Isports at kamalayang pangkalusugan na nagbubuklod sa kabataan at nagpapanatili sa kanilang aktibo.",
      en: "Sports, wellness, and health awareness that bring the youth together and keep them active.",
    },
    accent: "linear-gradient(145deg, #ffe0b8, #ffc2e4 46%, #cdb6ff)",
  },
  {
    title: { tl: "Kalikasan", en: "Environment" },
    description: {
      tl: "Paglilinis, pagtatanim ng puno, at kahandaan sa sakuna para sa mas ligtas at luntiang barangay.",
      en: "Clean-up drives, tree planting, and disaster readiness for a safer, greener barangay.",
    },
    accent: "linear-gradient(155deg, #d9c9ff, #ffc6e6 50%, #ffd9ad)",
  },
  {
    title: { tl: "Aktibong Mamamayan", en: "Active Citizenship" },
    description: {
      tl: "Mga pagpupulong ng kabataan, pagboboluntaryo, at pamumuno na nagbibigay sa kabataan ng bahagi sa mga lokal na desisyon.",
      en: "Youth assemblies, volunteering, and leadership that give the youth a part in local decisions.",
    },
    accent: "linear-gradient(145deg, #ffbd7a, #ffcf9c 40%, #ff9ad0)",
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
            <T tl="Pinagtutuunan" en="Areas of focus" />
          </p>
          <h2 className="section-title" id="programs-title">
            <T tl="Programa" en="Programs" />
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
          <article key={program.title.en}>
            <div
              className="program-visual"
              style={{ background: program.accent }}
              aria-hidden="true"
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
            </div>
            <h3 className="program-title">
              <T {...program.title} />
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
