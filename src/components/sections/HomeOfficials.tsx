"use client";

import Link from "next/link";
import { useState } from "react";
import { T } from "@/components/T";
import { OfficialModal } from "@/components/public/OfficialModal";
import { SectionHead } from "@/components/sections/SectionHead";
import { Async } from "@/components/ui/States";
import type { Official } from "@/lib/database";
import { useOfficials } from "@/lib/public";
import { thumbStyle } from "@/lib/thumb";

export function HomeOfficials() {
  const { data, error, loading, reload } = useOfficials();
  const [selected, setSelected] = useState<Official | null>(null);
  const featured = (data ?? []).slice(0, 4);

  return (
    <section className="home-section" aria-labelledby="officials-title">
      <SectionHead id="officials-title" kicker="Meet" title="Officials">
        <T
          tl="Ang mga kasalukuyang opisyal ng Sangguniang Kabataan."
          en="The current officials of the Sangguniang Kabataan."
        />
      </SectionHead>

      <Async
        loading={loading}
        error={error}
        empty={!featured.length}
        onRetry={reload}
        emptyText={
          <T
            tl="Wala pang nailathalang opisyal."
            en="No officials have been published yet."
          />
        }
      >
        <ul className="officials-grid">
          {featured.map((official) => (
            <li className="clickable" key={official.id}>
              <div
                className="thumb"
                aria-hidden="true"
                style={thumbStyle(official.image_url)}
              />
              <h3>
                <button
                  type="button"
                  className="row-trigger"
                  aria-haspopup="dialog"
                  onClick={() => setSelected(official)}
                >
                  {official.full_name}
                </button>
              </h3>
              <p>{official.position}</p>
            </li>
          ))}
        </ul>
      </Async>

      <Link className="section-more" href="/officials">
        All officials ↗
      </Link>
      {selected && (
        <OfficialModal official={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
