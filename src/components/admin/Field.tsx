"use client";

import { useRef, useState, type ReactNode } from "react";
import { Markup } from "@/components/ui/Markup";
import { safeUrl } from "@/lib/format";
import { friendlyError } from "@/lib/query";
import {
  isPrivateFile,
  signedUrl,
  upload,
  uploadRules,
  type Bucket,
} from "@/lib/storage";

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
    | "time"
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
  /** A heading shown above this field, to group the form into sections. */
  section?: string;
  /** The field is shown only while this returns true. */
  showIf?: (values: Record<string, FieldValue>) => boolean;
  /**
   * What a hidden field saves as. Without this a hidden field is left out of
   * the save, so it keeps whatever it already holds.
   */
  clearTo?: string | null | boolean;
  /** Where an upload goes. Images default to media, files to documents. */
  bucket?: Bucket;
  /** A number field that saves empty as "no value" instead of 0. */
  nullable?: boolean;
  /** What a new record starts with. */
  defaultValue?: string | boolean;
};

export type FieldValue = string | boolean;

type FieldProps = {
  field: FieldDef;
  value: FieldValue;
  onChange: (value: FieldValue) => void;
  onBusy: (busy: boolean) => void;
  /** Called with the stored value of each file uploaded in this form. */
  onUploaded?: (stored: string) => void;
};

function FileInput({ field, value, onChange, onBusy, onUploaded }: FieldProps) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const bucket: Bucket =
    field.bucket ?? (field.type === "image" ? "media" : "documents");
  const text = value as string;
  const privateFile = isPrivateFile(text);
  const url = privateFile ? null : safeUrl(text);

  const choose = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setBusy(true);
    onBusy(true);
    try {
      const stored = await upload(bucket, file);
      onUploaded?.(stored);
      onChange(stored);
    } catch (cause) {
      setError(friendlyError(cause));
    } finally {
      setBusy(false);
      onBusy(false);
    }
  };

  // A private file has no public link; ask for a short-lived one when opened.
  const openPrivate = async () => {
    setError("");
    try {
      window.open(await signedUrl(text), "_blank", "noopener,noreferrer");
    } catch (cause) {
      setError(friendlyError(cause));
    }
  };

  return (
    <div className="field">
      <label>
        <span>{field.label}</span>
        <input
          type="file"
          accept={uploadRules[bucket].accept}
          onChange={(event) => {
            choose(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </label>
      <small>{uploadRules[bucket].label}</small>
      {busy && <small role="status">Uploading…</small>}
      {error && (
        <small className="is-error" role="alert">
          {error}
        </small>
      )}
      {(url || privateFile) && (
        <p className="field-file">
          {field.type === "image" && url && (
            <span
              className="field-preview"
              style={{ backgroundImage: `url(${JSON.stringify(url)})` }}
            />
          )}
          {privateFile ? (
            <button type="button" className="text-button" onClick={openPrivate}>
              View file (private)
            </button>
          ) : (
            <a href={url!} target="_blank" rel="noreferrer">
              View file
            </a>
          )}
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

/** A textarea with formatting buttons, link and image helpers, and a preview. */
function ContentEditor({ field, value, onChange, onBusy, onUploaded }: FieldProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);
  const [panel, setPanel] = useState<"link" | "image" | null>(null);
  const [linkText, setLinkText] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [image, setImage] = useState({ alt: "", caption: "", credit: "", url: "" });
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState("");
  const text = value as string;

  const insert = (before: string, after = "") => {
    const area = ref.current;
    if (!area) return;
    const { selectionStart: start, selectionEnd: end } = area;
    const middle = text.slice(start, end) || "text";
    onChange(text.slice(0, start) + before + middle + after + text.slice(end));
    area.focus();
  };

  const append = (block: string) => {
    const area = ref.current;
    const at = area ? area.selectionEnd : text.length;
    const before = text.slice(0, at).replace(/\s+$/, "");
    const after = text.slice(at).replace(/^\s+/, "");
    onChange(`${before}${before ? "\n\n" : ""}${block}${after ? `\n\n${after}` : ""}`);
  };

  const addLink = () => {
    setProblem("");
    if (!safeUrl(linkUrl)) return setProblem("Enter a link that starts with https://");
    append(`[${linkText.trim() || linkUrl}](${linkUrl.trim()})`);
    setPanel(null);
    setLinkText("");
    setLinkUrl("");
  };

  const choosePicture = async (file: File | undefined) => {
    if (!file) return;
    setProblem("");
    setUploading(true);
    onBusy(true);
    try {
      const stored = await upload("media", file);
      onUploaded?.(stored);
      setImage((current) => ({ ...current, url: stored }));
    } catch (cause) {
      setProblem(friendlyError(cause));
    } finally {
      setUploading(false);
      onBusy(false);
    }
  };

  const addImage = () => {
    setProblem("");
    if (!image.url) return setProblem("Choose a picture first.");
    if (!image.alt.trim()) return setProblem("Describe the picture for screen readers.");
    const note = [image.caption.trim(), image.credit.trim()].filter(Boolean).join(" | ");
    const clean = (part: string) => part.replace(/[\]"]/g, "");
    append(`![${clean(image.alt.trim())}](${image.url}${note ? ` "${clean(note)}"` : ""})`);
    setPanel(null);
    setImage({ alt: "", caption: "", credit: "", url: "" });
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
        <button type="button" onClick={() => insert("\n\n1. ")}>
          Numbered
        </button>
        <button
          type="button"
          aria-pressed={panel === "link"}
          onClick={() => setPanel(panel === "link" ? null : "link")}
        >
          Link
        </button>
        <button
          type="button"
          aria-pressed={panel === "image"}
          onClick={() => setPanel(panel === "image" ? null : "image")}
        >
          Image
        </button>
        <button
          type="button"
          aria-pressed={preview}
          onClick={() => setPreview((shown) => !shown)}
        >
          Preview
        </button>
      </div>

      {panel === "link" && (
        <div className="editor-insert">
          <input
            aria-label="Link text"
            placeholder="Link text"
            value={linkText}
            onChange={(event) => setLinkText(event.target.value)}
          />
          <input
            aria-label="Link address"
            placeholder="https://"
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
          />
          <button type="button" className="button" onClick={addLink}>
            Insert link
          </button>
        </div>
      )}

      {panel === "image" && (
        <div className="editor-insert">
          <input
            type="file"
            aria-label="Picture"
            accept={uploadRules.media.accept}
            onChange={(event) => {
              choosePicture(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <input
            aria-label="Picture description"
            placeholder="Describe the picture (required)"
            maxLength={200}
            value={image.alt}
            onChange={(event) => setImage({ ...image, alt: event.target.value })}
          />
          <input
            aria-label="Caption"
            placeholder="Caption"
            maxLength={200}
            value={image.caption}
            onChange={(event) => setImage({ ...image, caption: event.target.value })}
          />
          <input
            aria-label="Credit"
            placeholder="Credit or source"
            maxLength={120}
            value={image.credit}
            onChange={(event) => setImage({ ...image, credit: event.target.value })}
          />
          <button
            type="button"
            className="button"
            disabled={uploading || !image.url}
            onClick={addImage}
          >
            {uploading ? "Uploading…" : "Insert image"}
          </button>
        </div>
      )}
      {problem && (
        <small className="is-error" role="alert">
          {problem}
        </small>
      )}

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
        {/* A saved value that is no longer offered stays selectable. */}
        {shared.value &&
          !field.options?.some((option) => option.value === shared.value) && (
            <option value={shared.value}>{shared.value} (current)</option>
          )}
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
