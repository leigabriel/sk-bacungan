"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { DataTable, type Column } from "@/components/admin/DataTable";
import type { FieldDef, FieldValue } from "@/components/admin/Field";
import { RecordForm, type Row } from "@/components/admin/RecordForm";
import { RecordView } from "@/components/admin/RecordView";
import { Modal } from "@/components/ui/Modal";
import { Async } from "@/components/ui/States";
import { formatDateTime } from "@/lib/format";
import { friendlyError, unwrap, useQuery } from "@/lib/query";
import { imagesInText, removeIfUnreferenced } from "@/lib/storage";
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
  /**
   * Delete moves a row to Trash (a `deleted_at` column) by default. Set to
   * false for tables without one; Delete then erases the row for good.
   */
  trash?: boolean;
  /** Hides active rows this returns false for (for example, a trashed parent). */
  visible?: (row: T) => boolean;
  /** Checks the form values before a save. Return a message to stop it. */
  validate?: (values: Record<string, FieldValue>) => string | null;
  /** Form fields shown as money in the detail view. */
  moneyFields?: string[];
  /** Extra content under the detail view. */
  detail?: (row: T) => ReactNode;
  /** Extra content under the permanent-delete warning. */
  purgeNote?: string;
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
  trash = true,
  visible,
  validate,
  moneyFields,
  detail,
  purgeNote,
  onChange,
}: ResourceManagerProps<T>) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [view, setView] = useState<"active" | "trash">("active");
  const [editing, setEditing] = useState<Partial<Row> | null>(null);
  const [viewing, setViewing] = useState<T | null>(null);
  const [removing, setRemoving] = useState<T | null>(null);
  const [purging, setPurging] = useState<T | null>(null);
  const [discarding, setDiscarding] = useState(false);
  const [working, setWorking] = useState(false);
  const [notice, setNotice] = useState({ tone: "", text: "" });
  const dirty = useRef(false);
  const markDirty = useCallback((value: boolean) => {
    dirty.current = value;
  }, []);

  const { data, error, loading, reload } = useQuery<T[]>(async (client) => {
    let query = client.from(table).select("*");
    if (where) query = query.eq(where[0], where[1]);
    return unwrap(
      await query.order(order.column, {
        ascending: order.ascending ?? false,
      }),
    );
  }, `${table}:${where?.join("=") ?? ""}`);

  const lowered = item.toLowerCase();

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

  const finish = (text: string) => {
    setNotice({ tone: "success", text });
    setEditing(null);
    setRemoving(null);
    setPurging(null);
    dirty.current = false;
    reload();
    onChange?.();
  };

  const fail = (failure: unknown) =>
    setNotice({ tone: "error", text: friendlyError(failure) });

  /** One update by id. RLS filters silently, so no row back means no change. */
  const change = async (row: T, patch: Record<string, unknown>, done: string) => {
    if (working) return;
    setWorking(true);
    const { data: changed, error: failure } = await db()
      .from(table)
      .update(patch)
      .eq("id", row.id)
      .select("id");
    setWorking(false);
    if (failure || !changed?.length) {
      setRemoving(null);
      return fail(failure ?? { message: "Nothing was changed." });
    }
    finish(done);
  };

  const moveToTrash = () =>
    removing &&
    change(
      removing,
      { deleted_at: new Date().toISOString() },
      `${item} moved to Trash.`,
    );

  /** Restoring keeps the draft, published, or archived state the row had. */
  const restore = (row: T) =>
    change(row, { deleted_at: null }, `${item} restored.`);

  const erase = async (row: T) => {
    if (working) return;
    setWorking(true);
    const { data: gone, error: failure } = await db()
      .from(table)
      .delete()
      .eq("id", row.id)
      .select("id");
    setWorking(false);
    if (failure || !gone?.length) {
      setPurging(null);
      setRemoving(null);
      return fail(failure ?? { message: "Nothing was deleted." });
    }
    // Uploaded files go too, but only the ones no other record still uses.
    const files = fields.flatMap((field) =>
      field.type === "image" || field.type === "file"
        ? [String(row[field.name] ?? "")]
        : field.type === "content"
          ? imagesInText(String(row[field.name] ?? ""))
          : [],
    );
    void Promise.all(files.filter(Boolean).map((file) => removeIfUnreferenced(file)));
    finish(trash ? `${item} deleted permanently.` : `${item} deleted.`);
  };

  const closeEditor = () => {
    if (dirty.current) setDiscarding(true);
    else setEditing(null);
  };

  const all = data ?? [];
  const active = all.filter((row) => !row.deleted_at && (visible?.(row) ?? true));
  const trashed = all.filter((row) => row.deleted_at);
  const inView = view === "trash" ? trashed : active;

  const term = search.trim().toLowerCase();
  const rows = inView.filter(
    (row) =>
      (!status || view === "trash" || row.status === status) &&
      (!term ||
        columns.some((column) =>
          String(column.value(row)).toLowerCase().includes(term),
        )),
  );

  const activeActions = (row: T) => (
    <>
      <button type="button" onClick={() => setViewing(row)}>
        View
      </button>
      <button type="button" onClick={() => setEditing(row)}>
        Edit
      </button>
      {publishing === "status" && (
        <>
          {row.status !== "published" ? (
            <button
              type="button"
              disabled={working}
              onClick={() => change(row, { status: "published" }, `${item} updated.`)}
            >
              Publish
            </button>
          ) : (
            <button
              type="button"
              disabled={working}
              onClick={() => change(row, { status: "draft" }, `${item} updated.`)}
            >
              Unpublish
            </button>
          )}
          {row.status !== "archived" && (
            <button
              type="button"
              disabled={working}
              onClick={() => change(row, { status: "archived" }, `${item} updated.`)}
            >
              Archive
            </button>
          )}
        </>
      )}
      {publishing === "flag" && (
        <button
          type="button"
          disabled={working}
          onClick={() =>
            change(row, { published: !row.published }, `${item} updated.`)
          }
        >
          {row.published ? "Unpublish" : "Publish"}
        </button>
      )}
      <button type="button" onClick={() => setRemoving(row)}>
        Delete
      </button>
    </>
  );

  const trashActions = (row: T) => (
    <>
      <button type="button" onClick={() => setViewing(row)}>
        View
      </button>
      <button type="button" disabled={working} onClick={() => restore(row)}>
        Restore
      </button>
      <button type="button" onClick={() => setPurging(row)}>
        Delete permanently
      </button>
    </>
  );

  const label = (row: T) => String(columns[0].value(row));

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
          {publishing === "status" && view === "active" && (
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
          {view === "active" && (
            <button type="button" className="button" onClick={() => setEditing({})}>
              Add {lowered}
            </button>
          )}
        </div>
      </header>

      {trash && (
        <div className="tabs" role="group" aria-label={`${title} list`}>
          <button
            type="button"
            aria-pressed={view === "active"}
            onClick={() => setView("active")}
          >
            Active ({active.length})
          </button>
          <button
            type="button"
            aria-pressed={view === "trash"}
            onClick={() => setView("trash")}
          >
            Trash ({trashed.length})
          </button>
        </div>
      )}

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
        emptyText={
          view === "trash"
            ? "Trash is empty."
            : inView.length
              ? "No matching records."
              : "No records yet."
        }
      >
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(row) => row.id}
          actions={view === "trash" ? trashActions : activeActions}
          onRowOpen={setViewing}
        />
      </Async>

      {editing && (
        <Modal
          title={`${editing.id === undefined ? "Add" : "Edit"} ${lowered}`}
          onClose={closeEditor}
        >
          <RecordForm
            table={table}
            fields={fields}
            row={editing}
            fixed={fixed}
            validate={validate}
            onDirty={markDirty}
            onCancel={closeEditor}
            onSaved={() => finish(`${item} saved.`)}
          />
        </Modal>
      )}

      {discarding && (
        <Modal title="Discard changes?" onClose={() => setDiscarding(false)}>
          <p>You have changes that are not saved. They will be lost.</p>
          <div className="modal-actions">
            <button
              type="button"
              className="button is-quiet"
              onClick={() => setDiscarding(false)}
            >
              Keep editing
            </button>
            <button
              type="button"
              className="button is-danger"
              onClick={() => {
                setDiscarding(false);
                dirty.current = false;
                setEditing(null);
              }}
            >
              Discard
            </button>
          </div>
        </Modal>
      )}

      {viewing && (
        <Modal title={label(viewing)} onClose={() => setViewing(null)}>
          {viewing.deleted_at && (
            <p className="modal-note">
              In Trash since {formatDateTime(String(viewing.deleted_at))}.
            </p>
          )}
          <RecordView fields={fields} row={viewing} moneyFields={moneyFields}>
            {detail?.(viewing)}
          </RecordView>
          <div className="modal-actions">
            <button
              type="button"
              className="button is-quiet"
              onClick={() => setViewing(null)}
            >
              Close
            </button>
            {viewing.deleted_at ? (
              <button
                type="button"
                className="button"
                disabled={working}
                onClick={() => {
                  const row = viewing;
                  setViewing(null);
                  restore(row);
                }}
              >
                Restore
              </button>
            ) : (
              <button
                type="button"
                className="button"
                onClick={() => {
                  setEditing(viewing);
                  setViewing(null);
                }}
              >
                Edit
              </button>
            )}
          </div>
        </Modal>
      )}

      {removing && (
        <Modal
          title={`Delete ${lowered}`}
          onClose={() => !working && setRemoving(null)}
        >
          {trash ? (
            <p>
              Move “{label(removing)}” to Trash? It will leave the website and
              the active list, but it is not erased. You can restore it from
              Trash.
            </p>
          ) : (
            <p>Delete “{label(removing)}”? This cannot be undone.</p>
          )}
          <div className="modal-actions">
            <button
              type="button"
              className="button is-quiet"
              disabled={working}
              onClick={() => setRemoving(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="button is-danger"
              disabled={working}
              onClick={trash ? moveToTrash : () => erase(removing)}
            >
              {working ? "Working…" : trash ? "Move to Trash" : "Delete"}
            </button>
          </div>
        </Modal>
      )}

      {purging && (
        <Modal
          title={`Delete ${lowered} permanently`}
          onClose={() => !working && setPurging(null)}
        >
          <p>
            Permanently delete “{label(purging)}”? This cannot be undone.
            {purgeNote ? ` ${purgeNote}` : ""} Uploaded files are removed only
            if no other record uses them.
          </p>
          <div className="modal-actions">
            <button
              type="button"
              className="button is-quiet"
              disabled={working}
              onClick={() => setPurging(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="button is-danger"
              disabled={working}
              onClick={() => erase(purging)}
            >
              {working ? "Deleting…" : "Delete permanently"}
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
