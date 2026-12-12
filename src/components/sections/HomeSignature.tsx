import { PixelMark } from "@/components/visual/PixelMark";

export function HomeSignature() {
  return (
    <section className="home-signature" aria-labelledby="signature-title">
      <h2 className="sr-only" id="signature-title">
        For the youth of Bacungan
      </h2>

      <p className="signature-intro" data-reveal>
        The Sangguniang Kabataan gives young people a voice in their barangay.
        We plan and carry out youth programs, and we work with the barangay
        council so that the needs of the kabataan are heard.
      </p>

      <div className="signature-main" aria-hidden="true" data-reveal>
        <span>Youth</span>
        <PixelMark className="signature-mark" />
        <span>First</span>
      </div>

      <div className="signature-meta" data-reveal>
        <div className="signature-meta-block">
          <span>Barangay Bacungan</span>
          <span>Naujan, Oriental Mindoro</span>
        </div>
        <div className="signature-meta-block signature-meta-block-end">
          <span>Website by</span>
          <span>Lei Gabriel</span>
        </div>
      </div>
    </section>
  );
}
