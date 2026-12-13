"use client";

import { useState } from "react";
import { T } from "@/components/T";
import { OfficialModal } from "@/components/lists/OfficialModal";
import { RecordTable } from "@/components/pages/RecordTable";
import { officials, type Official } from "@/data/officials";

export function OfficialsTable() {
  const [selected, setSelected] = useState<Official | null>(null);

  return (
    <>
      <RecordTable
        caption="SK officials"
        columns={["Name", "Position", "Committee", "Term"]}
        rows={officials.map((official) => ({
          key: official.position,
          cells: [
            <T key="name" tl="Pangalan ng opisyal" en="Name of official" />,
            official.position,
            <T key="committee" tl="Itatalaga pa" en="To be assigned" />,
            "—",
          ],
          onSelect: () => setSelected(official),
        }))}
      />
      {selected && (
        <OfficialModal official={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
