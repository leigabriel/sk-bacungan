"use client";

import { useRef, useState, type ReactNode } from "react";
import { Markup } from "@/components/ui/Markup";
import { safeUrl } from "@/lib/format";
import { friendlyError } from "@/lib/query";
import { upload, uploadRules } from "@/lib/storage";

export type FieldDef = {
  name: string;
  label: string;
  type?:
    | "text"
    | "email"
    | "url"
    | "textarea"
    | "content"
    | "number"
    | "date"
    | "select"
    | "checkbox"
    | "tags"
    | "image"
    | "file";
  required?: boolean;
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  step?: number;
  maxLength?: number;
  help?: string;
};

export type FieldValue = string | boolean;

type FieldProps = {
  field: FieldDef;
  value: FieldValue;
  onChange: (value: FieldValue) => void;
  onBusy: (busy: boolean) => void;
};

function FileInput({ field, value, onChange, onBusy }: FieldProps) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const bucket = field.type === "image" ? "media" : "documents";
  const url = safeUrl(value as string);

  const choose = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setBusy(true);
    onBusy(true);
    try {
      onChange(await upload(bucket, file));
    } catch (cause) {
      setError(friendlyError(cause));
    } finally {
      setBusy(false);
      onBusy(false);
    }
  };

  return (
    <div className="field">
      <label>
        <span>{field.label}</span>
        <input
          type="file"
          accept={uploadRules[bucket].accept}
          onChange={(event) => choose(event.target.files?.[0])}
        />
      </label>
      {busy && <small role="status">Uploading…</small>}
      {error && (
        <small className="is-error" role="alert">
          {error}
        </small>
      )}
      {url && (
        <p className="field-file">
          {field.type === "image" && (
            <span
              className="field-preview"
              style={{ backgroundImage: `url(${JSON.stringify(url)})` }}
            />
          )}
          <a href={url} target="_blank" rel="noreferrer">
            View file
          </a>
          <button
            type="button"
            className="text-button"
            onClick={() => onChange("")}
          >
            Remove
          </button>
        </p>
      )}
    </div>
  );
}

/** A textarea with simple formatting buttons and a preview. */
function ContentEditor({ field, value, onChange }: FieldProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);
  const text = value as string;

  const insert = (before: string, after = "") => {
    const area = ref.current;
    if (!area) return;
    const { selectionStart: start, selectionEnd: end } = area;
    const middle = text.slice(start, end) || "text";
    onChange(text.slice(0, start) + before + middle + after + text.slice(end));
    area.focus();
  };

  return (
    <div className="field">
      <div className="editor-bar">
        <span>{field.label}</span>
        <button type="button" onClick={() => insert("\n\n## ")}>
          Heading
        </button>
        <button type="button" onClick={() => insert("**", "**")}>
          Bold
        </button>
        <button type="button" onClick={() => insert("\n\n- ")}>
          List
        </button>
        <button
          type="button"
          aria-pressed={preview}
          onClick={() => setPreview((shown) => !shown)}
        >
          Preview
        </button>
      </div>
      {preview ? (
        <div className="editor-preview">
          <Markup text={text} />
        </div>
      ) : (
        <textarea
          ref={ref}
          aria-label={field.label}
          rows={10}
          required={field.required}
          value={text}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}

export function Field(props: FieldProps) {
  const { field, value, onChange } = props;
  const type = field.type ?? "text";
  if (type === "image" || type === "file") return <FileInput {...props} />;
  if (type === "content") return <ContentEditor {...props} />;

  if (type === "checkbox") {
    return (
      <label className="field field-check">
        <input
          type="checkbox"
          checked={value === true}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span>{field.label}</span>
      </label>
    );
  }

  const shared = {
    required: field.required,
    value: value as string,
    onChange: (event: { target: { value: string } }) =>
      onChange(event.target.value),
  };
  let control: ReactNode;
  if (type === "textarea") {
    control = <textarea rows={4} maxLength={field.maxLength} {...shared} />;
  } else if (type === "select") {
    control = (
      <select {...shared}>
        <option value="">{field.required ? "Choose…" : "None"}</option>
        {field.options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  } else {
    control = (
      <input
        type={type === "tags" ? "text" : type}
        min={field.min}
        max={field.max}
        step={field.step}
        maxLength={field.maxLength}
        {...shared}
      />
    );
  }

  return (
    <label className="field">
      <span>{field.label}</span>
      {control}
      {field.help && <small>{field.help}</small>}
    </label>
  );
}
