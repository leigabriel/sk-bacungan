"use client";

import { useState } from "react";
import { T } from "@/components/T";
import { RecordTable } from "@/components/pages/RecordTable";
import { OfficialModal, termOf } from "@/components/public/OfficialModal";
import { Async } from "@/components/ui/States";
import type { Official } from "@/lib/database";
import { useOfficials } from "@/lib/public";

export function OfficialsList() {
  const { data, error, loading, reload } = useOfficials();
  const [selected, setSelected] = useState<Official | null>(null);

  return (
    <>
      <Async
        loading={loading}
        error={error}
        empty={!data?.length}
        onRetry={reload}
        emptyText={
          <T
            tl="Wala pang nailathalang opisyal."
            en="No officials have been published yet."
          />
        }
      >
        <RecordTable
          caption="SK officials"
          columns={["Name", "Position", "Committee", "Term"]}
          rows={(data ?? []).map((official) => ({
            key: official.id,
            cells: [
              official.full_name,
              official.position,
              official.committee || "—",
              termOf(official) || "—",
            ],
            onSelect: () => setSelected(official),
          }))}
        />
      </Async>
      {selected && (
        <OfficialModal official={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
