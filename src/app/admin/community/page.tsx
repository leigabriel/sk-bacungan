"use client";

import { useState, type FormEvent } from "react";
import { DataTable } from "@/components/admin/DataTable";
import { StatusPill } from "@/components/admin/ResourceManager";
import { Modal } from "@/components/ui/Modal";
import { Async } from "@/components/ui/States";
import type { Message } from "@/lib/database";
import { formatDateTime } from "@/lib/format";
import { friendlyError, unwrap, useQuery } from "@/lib/query";
import { db } from "@/lib/supabase/client";

const statuses = ["new", "in_review", "resolved", "archived"] as const;

export default function AdminCommunity() {
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<Message | null>(null);
  const [failure, setFailure] = useState("");

  const { data, error, loading, reload } = useQuery<Message[]>(async (client) =>
    unwrap(
      await client
        .from("community_messages")
        .select("*")
        .order("created_at", { ascending: false }),
    ),
  );
  const all = data ?? [];
  const rows = all.filter((row) => !status || row.status === status);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    const form = new FormData(event.currentTarget);
    const { data: changed, error: cause } = await db()
      .from("community_messages")
      .update({
        status: form.get("status"),
        admin_note: String(form.get("note") ?? "").trim() || null,
      })
      .eq("id", selected.id)
      .select("id");
    if (cause || !changed?.length) {
      return setFailure(
        friendlyError(cause ?? { message: "Nothing was changed." }),
      );
    }
    setSelected(null);
    reload();
  };

  const remove = async () => {
    if (!selected) return;
    const { error: cause } = await db()
      .from("community_messages")
      .delete()
      .eq("id", selected.id);
    if (cause) return setFailure(friendlyError(cause));
    setSelected(null);
    reload();
  };

  return (
    <>
      <dl className="figures">
        {statuses.map((value) => (
          <div className="figure" key={value}>
            <dt>{value.replace("_", " ")}</dt>
            <dd>{all.filter((row) => row.status === value).length}</dd>
          </div>
        ))}
      </dl>

      <section className="panel" aria-label="Messages">
        <header className="panel-head">
          <h2>Messages and reports from the community</h2>
          <div className="panel-tools">
            <select
              aria-label="Filter by status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">All statuses</option>
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {value.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>
        </header>

        <Async
          loading={loading}
          error={error}
          empty={rows.length === 0}
          onRetry={reload}
          emptyText="No messages."
        >
          <DataTable
            rows={rows}
            rowKey={(row) => row.id}
            columns={[
              { label: "From", value: (row) => row.name },
              {
                label: "Message",
                value: (row) => row.message,
                render: (row) => (
                  <span className="clip">{row.message}</span>
                ),
              },
              {
                label: "Received",
                value: (row) => formatDateTime(row.created_at),
              },
              {
                label: "Status",
                value: (row) => row.status,
                render: (row) => <StatusPill value={row.status} />,
              },
            ]}
            actions={(row) => (
              <button
                type="button"
                onClick={() => {
                  setFailure("");
                  setSelected(row);
                }}
              >
                Review
              </button>
            )}
          />
        </Async>
      </section>

      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <p>
            <a href={`mailto:${encodeURIComponent(selected.email)}`}>
              {selected.email}
            </a>{" "}
            · {formatDateTime(selected.created_at)}
          </p>
          <p className="message-body">{selected.message}</p>
          <form className="modal-form" onSubmit={save} key={selected.id}>
            <label>
              <span>Status</span>
              <select name="status" defaultValue={selected.status}>
                {statuses.map((value) => (
                  <option key={value} value={value}>
                    {value.replace("_", " ")}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Internal note</span>
              <textarea
                name="note"
                rows={3}
                defaultValue={selected.admin_note ?? ""}
              />
            </label>
            {failure && (
              <p className="modal-note is-error" role="alert">
                {failure}
              </p>
            )}
            <button type="submit" className="modal-submit">
              Save
            </button>
            <button type="button" className="button is-danger" onClick={remove}>
              Delete message
            </button>
          </form>
        </Modal>
      )}
    </>
  );
}
