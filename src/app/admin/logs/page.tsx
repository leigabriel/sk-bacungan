"use client";

import { useState } from "react";
import { DataTable } from "@/components/admin/DataTable";
import { Async } from "@/components/ui/States";
import type { ActivityLog } from "@/lib/database";
import { downloadCsv, formatDateTime } from "@/lib/format";
import { unwrap, useQuery } from "@/lib/query";

export default function AdminLogs() {
  const [search, setSearch] = useState("");
  const { data, error, loading, reload } = useQuery<ActivityLog[]>(
    async (client) =>
      unwrap(
        await client
          .from("activity_logs")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(1000),
      ),
  );
  const term = search.trim().toLowerCase();
  const rows = (data ?? []).filter(
    (row) =>
      !term ||
      `${row.actor_name} ${row.action} ${row.entity} ${row.label}`
        .toLowerCase()
        .includes(term),
  );

  return (
    <section className="panel" aria-label="Activity logs">
      <header className="panel-head">
        <h2>Latest 1,000 administrative actions</h2>
        <div className="panel-tools">
          <input
            type="search"
            placeholder="Search"
            aria-label="Search activity"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <button
            type="button"
            className="button"
            disabled={!rows.length}
            onClick={() =>
              downloadCsv("activity-log", [
                ["When", "Who", "Action", "Record type", "Record"],
                ...rows.map((row) => [
                  formatDateTime(row.created_at),
                  row.actor_name,
                  row.action,
                  row.entity,
                  row.label ?? "",
                ]),
              ])
            }
          >
            Export CSV
          </button>
        </div>
      </header>
      <Async
        loading={loading}
        error={error}
        empty={rows.length === 0}
        onRetry={reload}
        emptyText="No activity yet."
      >
        <DataTable
          rows={rows}
          rowKey={(row) => row.id}
          columns={[
            { label: "When", value: (row) => formatDateTime(row.created_at) },
            { label: "Who", value: (row) => row.actor_name },
            { label: "Action", value: (row) => row.action },
            {
              label: "Record type",
              value: (row) => row.entity.replaceAll("_", " "),
            },
            { label: "Record", value: (row) => row.label ?? "—" },
          ]}
        />
      </Async>
    </section>
  );
}
