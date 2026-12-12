import { HeroEmblem } from "@/components/sections/HeroEmblem";
import { T } from "@/components/T";

export function HomeHero() {
  return (
    <section className="home-hero" aria-labelledby="hero-title">
      <div className="hero-stack" data-intro>
        <p className="hero-layer hero-layer-back">
          <T tl="Para sa" en="For the" />
        </p>
        <HeroEmblem />
        <p className="hero-layer hero-layer-front">
          <T tl="Kabataan" en="Youth" />
        </p>
      </div>

      <h1 className="hero-title" id="hero-title" data-intro>
        <span>Sangguniang Kabataan</span> <span>Barangay Bacungan</span>
      </h1>
      <p className="hero-lede" data-intro>
        <T
          tl="Ang konseho ng kabataan ng Barangay Bacungan, Naujan, Oriental Mindoro. Nakikinig sa mga kabataan at isinasagawa ang kanilang mga ideya."
          en="The youth council of Barangay Bacungan, Naujan, Oriental Mindoro. Listening to young people and turning their ideas into action."
        />
      </p>
    </section>
  );
}
