"use client";

import { useState, type FormEvent } from "react";
import { Field, type FieldDef, type FieldValue } from "@/components/admin/Field";
import { friendlyError } from "@/lib/query";
import { db } from "@/lib/supabase/client";

export type Row = { id: string | number; [key: string]: unknown };

function initialValue(field: FieldDef, row: Partial<Row>): FieldValue {
  const value = row[field.name];
  if (field.type === "checkbox") return value === true;
  if (Array.isArray(value)) return value.join(", ");
  if (value === null || value === undefined) return "";
  // Timestamps shown in a date field use the Philippine date.
  if (field.type === "date" && String(value).includes("T")) {
    return new Date(String(value)).toLocaleDateString("en-CA", {
      timeZone: "Asia/Manila",
    });
  }
  return String(value);
}

/** Converts form text back into what the column stores. */
function columnValue(field: FieldDef, value: FieldValue) {
  if (typeof value === "boolean") return value;
  const text = value.trim();
  if (field.type === "tags") {
    return text
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
  if (field.type === "number") return text === "" ? 0 : Number(text);
  // Text columns that are not nullable take an empty string.
  if (text === "") {
    return ["textarea", "content"].includes(field.type ?? "") ? "" : null;
  }
  return text;
}

type RecordFormProps = {
  table: string;
  fields: FieldDef[];
  /** An existing row is updated; one without an id is inserted. */
  row: Partial<Row>;
  /** Columns set on insert that the form does not show. */
  fixed?: Record<string, unknown>;
  onSaved: () => void;
};

export function RecordForm({
  table,
  fields,
  row,
  fixed,
  onSaved,
}: RecordFormProps) {
  const [values, setValues] = useState<Record<string, FieldValue>>(() =>
    Object.fromEntries(
      fields.map((field) => [field.name, initialValue(field, row)]),
    ),
  );
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const record = Object.fromEntries(
      fields.map((field) => [
        field.name,
        columnValue(field, values[field.name]),
      ]),
    );
    const query = db().from(table);
    const { data, error: failure } = await (
      row.id === undefined
        ? query.insert({ ...fixed, ...record })
        : query.update(record).eq("id", row.id)
    ).select("id");
    setBusy(false);
    if (failure) return setError(friendlyError(failure));
    // Row Level Security filters silently: no row back means nothing changed.
    if (!data?.length) return setError("The record was not saved.");
    onSaved();
  };

  return (
    <form className="modal-form" onSubmit={submit}>
      {fields.map((field) => (
        <Field
          key={field.name}
          field={field}
          value={values[field.name]}
          onBusy={setUploading}
          onChange={(value) =>
            setValues((current) => ({ ...current, [field.name]: value }))
          }
        />
      ))}
      {error && (
        <p className="modal-note is-error" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        className="modal-submit"
        disabled={busy || uploading}
      >
        {busy ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
