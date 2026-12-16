"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Field,
  type FieldDef,
  type FieldValue,
} from "@/components/admin/Field";
import { friendlyError } from "@/lib/query";
import { imagesInText, removeIfUnreferenced } from "@/lib/storage";
import { db } from "@/lib/supabase/client";

export type Row = {
  id: string | number;
  deleted_at?: string | null;
  [key: string]: unknown;
};

function initialValue(field: FieldDef, row: Partial<Row>): FieldValue {
  const value = row[field.name];
  // A new record (no id) starts with the field's default.
  if (row.id === undefined && value === undefined && field.defaultValue !== undefined) {
    return field.defaultValue;
  }
  if (field.type === "checkbox") return value === true;
  if (Array.isArray(value)) return value.join(", ");
  if (value === null || value === undefined) return "";
  // Timestamps shown in a date field use the Philippine date.
  if (field.type === "date" && String(value).includes("T")) {
    return new Date(String(value)).toLocaleDateString("en-CA", {
      timeZone: "Asia/Manila",
    });
  }
  // The database returns times as HH:MM:SS; the field wants HH:MM.
  if (field.type === "time") return String(value).slice(0, 5);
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
  if (field.type === "number") {
    return text === "" ? (field.nullable ? null : 0) : Number(text);
  }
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
  /**
   * Checks the values before saving. Return a message to stop the save, or
   * null to go on. Values are the raw form text.
   */
  validate?: (values: Record<string, FieldValue>) => string | null;
  onSaved: () => void;
  /** Without this the form shows no Cancel button (for forms that are not modals). */
  onCancel?: () => void;
  /** Reports whether the form holds changes that are not saved yet. */
  onDirty?: (dirty: boolean) => void;
};

const isFile = (field: FieldDef) =>
  field.type === "image" || field.type === "file";

export function RecordForm({
  table,
  fields,
  row,
  fixed,
  validate,
  onSaved,
  onCancel,
  onDirty,
}: RecordFormProps) {
  const [initial] = useState(
    () =>
      Object.fromEntries(
        fields.map((field) => [field.name, initialValue(field, row)]),
      ) as Record<string, FieldValue>,
  );
  const [values, setValues] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // Files uploaded in this form, so ones that end up unused can be cleaned up.
  const uploaded = useRef<string[]>([]);
  const saved = useRef(false);

  const dirty = useMemo(
    () => Object.keys(initial).some((name) => values[name] !== initial[name]),
    [initial, values],
  );
  useEffect(() => {
    onDirty?.(dirty);
  }, [dirty, onDirty]);

  // Leaving without saving: forget files uploaded here that nothing uses.
  useEffect(
    () => () => {
      if (saved.current) return;
      uploaded.current.forEach((file) => void removeIfUnreferenced(file));
    },
    [],
  );

  const visible = (field: FieldDef) => !field.showIf || field.showIf(values);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setError("");
    const problem = validate?.(values);
    if (problem) return setError(problem);

    const record: Record<string, unknown> = {};
    for (const field of fields) {
      if (visible(field)) {
        record[field.name] = columnValue(field, values[field.name]);
      } else if (field.clearTo !== undefined) {
        record[field.name] = field.clearTo;
      }
    }
    setBusy(true);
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

    saved.current = true;
    // Files this record no longer points at: replaced ones and abandoned uploads.
    const kept = new Set<string>();
    const dropped = new Set<string>();
    for (const field of fields) {
      if (isFile(field)) {
        const before = String(row[field.name] ?? "");
        const after = visible(field)
          ? String(record[field.name] ?? "")
          : before;
        if (after) kept.add(after);
        if (before && before !== after) dropped.add(before);
      } else if (field.type === "content") {
        const before = imagesInText(String(row[field.name] ?? ""));
        const after = new Set(imagesInText(String(record[field.name] ?? "")));
        after.forEach((url) => kept.add(url));
        before
          .filter((url) => !after.has(url))
          .forEach((url) => dropped.add(url));
      }
    }
    uploaded.current
      .filter((file) => !kept.has(file))
      .forEach((file) => dropped.add(file));
    // Runs after the save, so the new references are already in place.
    void Promise.all([...dropped].map((file) => removeIfUnreferenced(file)));
    onSaved();
  };

  return (
    <form className="modal-form" onSubmit={submit}>
      {fields.filter(visible).map((field) => (
        <div className="form-group" key={field.name}>
          {field.section && <h3 className="form-section">{field.section}</h3>}
          <Field
            field={field}
            value={values[field.name]}
            onBusy={setUploading}
            onUploaded={(stored) => uploaded.current.push(stored)}
            onChange={(value) =>
              setValues((current) => ({ ...current, [field.name]: value }))
            }
          />
        </div>
      ))}
      {error && (
        <p className="modal-note is-error" role="alert">
          {error}
        </p>
      )}
      {onCancel ? (
        <div className="modal-actions">
          {onCancel && (
            <button
              type="button"
              className="button is-quiet"
              onClick={onCancel}
              disabled={busy}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="modal-submit"
            disabled={busy || uploading}
          >
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      ) : (
        <button
          type="submit"
          className="modal-submit"
          disabled={busy || uploading}
        >
          {busy ? "Saving…" : "Save"}
        </button>
      )}
    </form>
  );
}
