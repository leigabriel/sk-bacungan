import { HeroEmblem } from "@/components/sections/HeroEmblem";
import { T } from "@/components/T";

export function HomeHero() {
  return (
    <section
      className="home-hero hero-gradient"
      aria-labelledby="hero-title"
    >
      <div className="hero-stack">
        <p className="hero-layer hero-layer-back">Para sa</p>
        <HeroEmblem />
        <p className="hero-layer hero-layer-front">Kabataan</p>
      </div>

      <h1 className="hero-title" id="hero-title">
        <span>Sangguniang Kabataan</span> <span>Barangay Bacungan</span>
      </h1>
      <p className="hero-lede">
        <T
          tl="Ang konseho ng kabataan ng Barangay Bacungan, Naujan, Oriental Mindoro. Nakikinig sa mga kabataan at isinasagawa ang kanilang mga ideya."
          en="The youth council of Barangay Bacungan, Naujan, Oriental Mindoro. Listening to young people and turning their ideas into action."
        />
      </p>
    </section>
  );
}
