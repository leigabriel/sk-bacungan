import type { ReactNode } from "react";

type SectionHeadProps = {
  id: string;
  kicker: string;
  title: string;
  children: ReactNode;
};

export function SectionHead({ id, kicker, title, children }: SectionHeadProps) {
  return (
    <header className="section-head" data-reveal>
      <div>
        <p className="section-kicker">{kicker}</p>
        <h2 className="section-title" id={id}>
          {title}
        </h2>
      </div>
      <p className="section-lede">{children}</p>
    </header>
  );
}
