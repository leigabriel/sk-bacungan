"use client";

import Link from "next/link";
import { useState } from "react";
import { T } from "@/components/T";
import { OfficialModal } from "@/components/lists/OfficialModal";
import { SectionHead } from "@/components/sections/SectionHead";
import { officials, type Official } from "@/data/officials";

const featured = officials.filter((official) =>
  [
    "SK Chairperson",
    "SK Secretary",
    "SK Treasurer",
    "SK Kagawad 1",
  ].includes(official.position),
);

export function HomeOfficials() {
  const [selected, setSelected] = useState<Official | null>(null);

  return (
    <section className="home-section" aria-labelledby="officials-title">
      <SectionHead id="officials-title" kicker="Meet" title="Officials">
        <T
          tl="Ilalagay ang mga pangalan at larawan kapag nakumpirma na ng SK."
          en="Names and photos will be added once the SK confirms them."
        />
      </SectionHead>

      <ul className="officials-grid" data-reveal-group>
        {featured.map((official) => (
          <li className="clickable" key={official.position}>
            <div className="thumb" aria-hidden="true" />
            <h3>
              <button
                type="button"
                className="row-trigger"
                aria-haspopup="dialog"
                onClick={() => setSelected(official)}
              >
                {official.position}
              </button>
            </h3>
            <p>
              <T tl="Pangalan ng opisyal" en="Name of official" />
            </p>
          </li>
        ))}
      </ul>

      <Link className="section-more" href="/officials">
        All officials ↗
      </Link>
      {selected && (
        <OfficialModal official={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
