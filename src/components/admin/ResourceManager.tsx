"use client";

import { useEffect, useState } from "react";
import { DataTable, type Column } from "@/components/admin/DataTable";
import type { FieldDef } from "@/components/admin/Field";
import { RecordForm, type Row } from "@/components/admin/RecordForm";
import { Modal } from "@/components/ui/Modal";
import { Async } from "@/components/ui/States";
import { friendlyError, unwrap, useQuery } from "@/lib/query";
import { db } from "@/lib/supabase/client";

type ResourceManagerProps<T extends Row> = {
  table: string;
  title: string;
  /** Singular name used on buttons and dialogs. */
  item: string;
  fields: FieldDef[];
  columns: Column<T>[];
  order: { column: string; ascending?: boolean };
  /**
   * "status" rows move between draft, published, and archived.
   * "flag" rows have a `published` yes/no column.
   */
  publishing?: "status" | "flag";
  where?: [column: string, value: string];
  fixed?: Record<string, unknown>;
  onChange?: () => void;
};

export function ResourceManager<T extends Row>({
  table,
  title,
  item,
  fields,
  columns,
  order,
  publishing,
  where,
  fixed,
  onChange,
}: ResourceManagerProps<T>) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<Partial<Row> | null>(null);
  const [removing, setRemoving] = useState<T | null>(null);
  const [notice, setNotice] = useState({ tone: "", text: "" });

  const { data, error, loading, reload } = useQuery<T[]>(async (client) => {
    let query = client.from(table).select("*");
    if (where) query = query.eq(where[0], where[1]);
    return unwrap(
      await query.order(order.column, {
        ascending: order.ascending ?? false,
      }),
    );
  }, `${table}:${where?.join("=") ?? ""}`);

  // Quick actions link here with ?new=1.
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      if (params.get("new") === "1" && publishing === "status") {
        setEditing({});
        window.history.replaceState(null, "", window.location.pathname);
      }
    });
    return () => clearTimeout(timer);
  }, [publishing]);

  const done = (text: string) => {
    setNotice({ tone: "success", text });
    setEditing(null);
    setRemoving(null);
    reload();
    onChange?.();
  };

  const change = async (row: T, patch: Record<string, unknown>) => {
    const { data: changed, error: failure } = await db()
      .from(table)
      .update(patch)
      .eq("id", row.id)
      .select("id");
    if (failure || !changed?.length) {
      return setNotice({
        tone: "error",
        text: friendlyError(failure ?? { message: "Nothing was changed." }),
      });
    }
    done(`${item} updated.`);
  };

  const remove = async () => {
    if (!removing) return;
    const { data: gone, error: failure } = await db()
      .from(table)
      .delete()
      .eq("id", removing.id)
      .select("id");
    if (failure || !gone?.length) {
      setRemoving(null);
      return setNotice({
        tone: "error",
        text: friendlyError(failure ?? { message: "Nothing was deleted." }),
      });
    }
    done(`${item} deleted.`);
  };

  const term = search.trim().toLowerCase();
  const rows = (data ?? []).filter(
    (row) =>
      (!status || row.status === status) &&
      (!term ||
        columns.some((column) =>
          String(column.value(row)).toLowerCase().includes(term),
        )),
  );

  const actions = (row: T) => (
    <>
      <button type="button" onClick={() => setEditing(row)}>
        Edit
      </button>
      {publishing === "status" && (
        <>
          {row.status !== "published" ? (
            <button
              type="button"
              onClick={() => change(row, { status: "published" })}
            >
              Publish
            </button>
          ) : (
            <button
              type="button"
              onClick={() => change(row, { status: "draft" })}
            >
              Unpublish
            </button>
          )}
          {row.status !== "archived" && (
            <button
              type="button"
              onClick={() => change(row, { status: "archived" })}
            >
              Archive
            </button>
          )}
        </>
      )}
      {publishing === "flag" && (
        <button
          type="button"
          onClick={() => change(row, { published: !row.published })}
        >
          {row.published ? "Unpublish" : "Publish"}
        </button>
      )}
      <button type="button" onClick={() => setRemoving(row)}>
        Delete
      </button>
    </>
  );

  return (
    <section className="panel" aria-label={title}>
      <header className="panel-head">
        <h2>{title}</h2>
        <div className="panel-tools">
          <input
            type="search"
            placeholder="Search"
            aria-label={`Search ${title}`}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {publishing === "status" && (
            <select
              aria-label="Filter by status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">All statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          )}
          <button type="button" className="button" onClick={() => setEditing({})}>
            Add {item.toLowerCase()}
          </button>
        </div>
      </header>

      {notice.text && (
        <p
          className={`state${notice.tone === "error" ? " is-error" : ""}`}
          role="status"
        >
          {notice.text}
        </p>
      )}

      <Async
        loading={loading}
        error={error}
        empty={rows.length === 0}
        onRetry={reload}
        emptyText={data?.length ? "No matching records." : "No records yet."}
      >
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(row) => row.id}
          actions={actions}
        />
      </Async>

      {editing && (
        <Modal
          title={`${editing.id === undefined ? "Add" : "Edit"} ${item.toLowerCase()}`}
          onClose={() => setEditing(null)}
        >
          <RecordForm
            table={table}
            fields={fields}
            row={editing}
            fixed={fixed}
            onSaved={() => done(`${item} saved.`)}
          />
        </Modal>
      )}

      {removing && (
        <Modal
          title={`Delete ${item.toLowerCase()}`}
          onClose={() => setRemoving(null)}
        >
          <p>
            Delete “{String(columns[0].value(removing))}”? This cannot be undone.
          </p>
          <div className="modal-actions">
            <button
              type="button"
              className="button is-quiet"
              onClick={() => setRemoving(null)}
            >
              Cancel
            </button>
            <button type="button" className="button is-danger" onClick={remove}>
              Delete
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}

export function StatusPill({ value }: { value: string }) {
  return <span className={`pill pill-${value}`}>{value.replace("_", " ")}</span>;
}
