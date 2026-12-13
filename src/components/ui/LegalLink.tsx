"use client";

import { useState, type ReactNode } from "react";
import { T } from "@/components/T";
import { Modal } from "@/components/ui/Modal";
import { legal } from "@/data/legal";

type LegalLinkProps = { document: keyof typeof legal; children: ReactNode };

export function LegalLink({ document, children }: LegalLinkProps) {
  const [open, setOpen] = useState(false);
  const { title, intro, sections } = legal[document];

  return (
    <>
      <button type="button" className="text-button" onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && (
        <Modal title={title} onClose={() => setOpen(false)}>
          <p>
            <T {...intro} />
          </p>
          {sections.map((section) => (
            <section key={section.label}>
              <h3>{section.label}</h3>
              <p>
                <T {...section.body} />
              </p>
            </section>
          ))}
        </Modal>
      )}
    </>
  );
}
