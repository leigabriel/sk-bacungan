import { T } from "@/components/T";
import { PixelMark } from "@/components/visual/PixelMark";

export function HomeSignature() {
  return (
    <section className="home-signature" aria-labelledby="signature-title">
      <h2 className="sr-only" id="signature-title">
        <T tl="Para sa kabataan ng Bacungan" en="For the youth of Bacungan" />
      </h2>

      <p className="signature-intro" data-reveal>
        <T
          tl="Binibigyan ng Sangguniang Kabataan ng boses ang mga kabataan sa kanilang barangay. Nagpaplano at nagpapatupad kami ng mga programa para sa kabataan, at nakikipagtulungan sa konseho ng barangay upang marinig ang kanilang pangangailangan."
          en="The Sangguniang Kabataan gives young people a voice in their barangay. We plan and carry out youth programs, and we work with the barangay council so that the needs of the youth are heard."
        />
      </p>

      <div className="signature-main" aria-hidden="true" data-reveal>
        <span>
          <T tl="Kabataan" en="Youth" />
        </span>
        <PixelMark className="signature-mark" />
        <span>
          <T tl="Muna" en="First" />
        </span>
      </div>

      <div className="signature-meta" data-reveal>
        <div className="signature-meta-block">
          <span>Barangay Bacungan</span>
          <span>Naujan, Oriental Mindoro</span>
        </div>
        <div className="signature-meta-block signature-meta-block-end">
          <span>
            <T tl="Website ni" en="Website by" />
          </span>
          <span>Lei Gabriel</span>
        </div>
      </div>
    </section>
  );
}
