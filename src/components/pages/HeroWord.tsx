/** Page wordmark, scaled down for long words so it never overflows. */
export function HeroWord({ id, text }: { id: string; text: string }) {
  return (
    <h1
      className="about-hero-word"
      id={id}
      style={{ fontSize: `${Math.min(26, 165 / text.length)}cqw` }}
    >
      {text}
    </h1>
  );
}
