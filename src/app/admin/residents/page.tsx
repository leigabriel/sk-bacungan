"use client";

import { useState } from "react";
import { DataTable } from "@/components/admin/DataTable";
import { StatusPill } from "@/components/admin/ResourceManager";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { Async } from "@/components/ui/States";
import type { Profile } from "@/lib/database";
import { formatDate, fullName } from "@/lib/format";
import { unwrap, useQuery } from "@/lib/query";
import { useSession } from "@/lib/session";
import { db } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";

export default function AdminResidents() {
  const { profile: me } = useSession();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [role, setRole] = useState("resident");
  const [selected, setSelected] = useState<Profile | null>(null);
  const [workingId, setWorkingId] = useState<string | null>(null);

  const { data, error, loading, reload } = useQuery<Profile[]>(async (client) =>
    unwrap(
      await client
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false }),
    ),
  );

  const term = search.trim().toLowerCase();
  const rows = (data ?? []).filter(
    (row) =>
      (!role || row.role === role) &&
      (!status || row.status === status) &&
      (!term ||
        `${fullName(row)} ${row.email}`.toLowerCase().includes(term)),
  );

  const toggle = async (row: Profile) => {
    if (workingId) return;
    setWorkingId(row.id);
    const next = row.status === "active" ? "inactive" : "active";
    const { data: changed, error: cause } = await db()
      .from("profiles")
      .update({ status: row.status === "active" ? "inactive" : "active" })
      .eq("id", row.id)
      .select("id");
    setWorkingId(null);
    if (cause || !changed?.length) {
      toast.error(cause ?? "Nothing was changed. Please try again.");
    } else {
      toast.success(
        next === "inactive"
          ? "The account was deactivated."
          : "The account was activated.",
      );
    }
    setSelected(null);
    reload();
  };

  return (
    <section className="panel" aria-label="Accounts">
      <header className="panel-head">
        <h2>Accounts</h2>
        <div className="panel-tools">
          <input
            type="search"
            placeholder="Search name or email"
            aria-label="Search accounts"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            aria-label="Filter by role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="">All roles</option>
            <option value="resident">Residents</option>
            <option value="admin">Admins</option>
          </select>
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </header>

      <Async
        loading={loading}
        error={error}
        empty={rows.length === 0}
        onRetry={reload}
        emptyText="No matching accounts."
      >
        <DataTable
          rows={rows}
          rowKey={(row) => row.id}
          columns={[
            { label: "Name", value: (row) => fullName(row) || "—" },
            { label: "Email", value: (row) => row.email },
            { label: "Role", value: (row) => row.role },
            { label: "Registered", value: (row) => formatDate(row.created_at) },
            {
              label: "Status",
              value: (row) => row.status,
              render: (row) => <StatusPill value={row.status} />,
            },
          ]}
          actions={(row) => (
            <>
              <button type="button" onClick={() => setSelected(row)}>
                View
              </button>
              {row.id !== me?.id && (
                <button
                  type="button"
                  disabled={workingId !== null}
                  onClick={() => toggle(row)}
                >
                  {workingId === row.id && <Spinner />}
                  {row.status === "active" ? "Deactivate" : "Activate"}
                </button>
              )}
            </>
          )}
        />
      </Async>

      {selected && (
        <Modal
          title={fullName(selected) || "Account"}
          onClose={() => setSelected(null)}
        >
          <dl className="modal-facts">
            <dt>Email</dt>
            <dd>{selected.email}</dd>
            <dt>Phone</dt>
            <dd>{selected.phone || "—"}</dd>
            <dt>Address</dt>
            <dd>{selected.address || "—"}</dd>
            <dt>Role</dt>
            <dd>{selected.role}</dd>
            <dt>Status</dt>
            <dd>{selected.status}</dd>
            <dt>Registered</dt>
            <dd>{formatDate(selected.created_at)}</dd>
          </dl>
        </Modal>
      )}
    </section>
  );
}
