"use client";

import { useState } from "react";
import { T } from "@/components/T";
import { RecordTable } from "@/components/pages/RecordTable";
import { Modal } from "@/components/ui/Modal";
import { documents, type SkDocument } from "@/data/documents";

const notPosted = { tl: "Hindi pa nailalathala", en: "Not yet posted" };

export function DocumentsTable() {
  const [selected, setSelected] = useState<SkDocument | null>(null);

  return (
    <>
      <RecordTable
        caption="SK documents"
        columns={["Document", "Category", "Status", "Year"]}
        rows={documents.map((document) => ({
          key: document.name,
          cells: [
            document.name,
            document.category,
            <T key="status" {...notPosted} />,
            "—",
          ],
          onSelect: () => setSelected(document),
        }))}
      />
      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <p>
            <T {...selected.about} />
          </p>
          <dl className="modal-facts">
            <dt>Category</dt>
            <dd>{selected.category}</dd>
            <dt>Status</dt>
            <dd>
              <T {...notPosted} />
            </dd>
          </dl>
          <p className="modal-note">
            <T
              tl="Makikita rito ang file kapag nailathala na."
              en="The file will appear here once it is posted."
            />
          </p>
        </Modal>
      )}
    </>
  );
}
