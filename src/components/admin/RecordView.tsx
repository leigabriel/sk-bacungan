"use client";

import type { ReactNode } from "react";
import { StoredFileLink } from "@/components/admin/StoredFileLink";
import type { FieldDef, FieldValue } from "@/components/admin/Field";
import { Markup } from "@/components/ui/Markup";
import { formatDate, money, safeUrl } from "@/lib/format";

type RecordViewProps = {
  fields: FieldDef[];
  row: Record<string, unknown>;
  /** Fields shown as money. */
  moneyFields?: string[];
  children?: ReactNode;
};

/** The form values the row would open with, so `showIf` rules apply. */
function valuesOf(fields: FieldDef[], row: Record<string, unknown>) {
  return Object.fromEntries(
    fields.map((field) => [
      field.name,
      field.type === "checkbox"
        ? row[field.name] === true
        : String(row[field.name] ?? ""),
    ]),
  ) as Record<string, FieldValue>;
}

/** A read-only detail view built from the same field list as the form. */
export function RecordView({ fields, row, moneyFields = [], children }: RecordViewProps) {
  const values = valuesOf(fields, row);
  const shown = fields.filter((field) => !field.showIf || field.showIf(values));

  const show = (field: FieldDef): ReactNode => {
    const raw = row[field.name];
    if (field.type === "checkbox") return raw === true ? "Yes" : "No";
    if (raw === null || raw === undefined || raw === "") return null;
    const text = String(raw);
    switch (field.type) {
      case "content":
        return <Markup text={text} />;
      case "image":
      case "file":
        return <StoredFileLink value={text} label="Open file" />;
      case "select":
        return field.options?.find((option) => option.value === text)?.label ?? text;
      case "date":
        return formatDate(text);
      case "time":
        return text.slice(0, 5);
      case "tags":
        return Array.isArray(raw) ? raw.join(", ") : text;
      case "url":
        return safeUrl(text) ? (
          <a className="text-button" href={text} target="_blank" rel="noreferrer">
            {text}
          </a>
        ) : (
          text
        );
      case "number":
        return moneyFields.includes(field.name) ? money(Number(raw)) : text;
      default:
        return <span className="message-body">{text}</span>;
    }
  };

  return (
    <>
      <dl className="modal-facts record-view">
        {shown.map((field) => {
          const content = show(field);
          return (
            <div className="modal-fact" key={field.name}>
              <dt>{field.label}</dt>
              <dd>{content ?? "—"}</dd>
            </div>
          );
        })}
      </dl>
      {children}
    </>
  );
}
