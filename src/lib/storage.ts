import { db } from "@/lib/supabase/client";

export type Bucket = "media" | "documents" | "records";

const MB = 1024 * 1024;
const OFFICE = [
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

/**
 * What each bucket accepts. The same limits are set on the bucket itself in
 * supabase/schema.sql and the migration, which is the check that cannot be
 * skipped; these checks give a clear message before anything is sent.
 */
export const uploadRules = {
  media: {
    accept: "image/jpeg,image/png,image/webp,image/gif",
    extensions: ["jpg", "jpeg", "png", "webp", "gif"],
    types: ["image/jpeg", "image/png", "image/webp", "image/gif"],
    maxBytes: 5 * MB,
    label: "JPG, PNG, WebP, or GIF images up to 5 MB",
  },
  documents: {
    accept: ".pdf,.jpg,.jpeg,.png,.docx,.xlsx",
    extensions: ["pdf", "jpg", "jpeg", "png", "docx", "xlsx"],
    types: ["application/pdf", "image/jpeg", "image/png", ...OFFICE],
    maxBytes: 10 * MB,
    label: "PDF, JPG, PNG, DOCX, or XLSX files up to 10 MB",
  },
  // Private: receipts and vouchers. Only admins can open them, by signed link.
  records: {
    accept: ".pdf,.jpg,.jpeg,.png,.docx,.xlsx",
    extensions: ["pdf", "jpg", "jpeg", "png", "docx", "xlsx"],
    types: ["application/pdf", "image/jpeg", "image/png", ...OFFICE],
    maxBytes: 10 * MB,
    label: "PDF, JPG, PNG, DOCX, or XLSX files up to 10 MB",
  },
} satisfies Record<Bucket, unknown>;

/** Throws a readable error when a file is not allowed in the bucket. */
export function validateFile(bucket: Bucket, file: File) {
  const rules = uploadRules[bucket];
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!rules.extensions.includes(extension)) {
    throw new Error(`Choose ${rules.label}.`);
  }
  // Some systems leave the type empty; the extension check above covers that.
  if (file.type && !(rules.types as string[]).includes(file.type)) {
    throw new Error(`Choose ${rules.label}.`);
  }
  if (file.size === 0) throw new Error("That file is empty.");
  if (file.size > rules.maxBytes) {
    throw new Error(`Files must be ${rules.maxBytes / MB} MB or smaller.`);
  }
}

/**
 * Uploads a file under a random name. Public buckets return the public link;
 * the private bucket returns "private:<path>", which only admins can open.
 */
export async function upload(bucket: Bucket, file: File) {
  validateFile(bucket, file);
  const extension = file.name.split(".").pop()!.toLowerCase();
  const path = `${crypto.randomUUID()}.${extension}`;
  const storage = db().storage.from(bucket);
  const { error } = await storage.upload(path, file, {
    contentType: file.type || undefined,
  });
  if (error) throw error;
  if (bucket === "records") return `private:${path}`;
  return storage.getPublicUrl(path).data.publicUrl as string;
}

/** Splits a stored value into its bucket and path, or null if it is not ours. */
export function parseStored(value: string | null | undefined) {
  if (!value) return null;
  if (value.startsWith("private:")) {
    return { bucket: "records" as Bucket, path: value.slice(8) };
  }
  const match = value.match(
    /\/storage\/v1\/object\/public\/(media|documents)\/([^?#]+)/,
  );
  return match
    ? { bucket: match[1] as Bucket, path: decodeURIComponent(match[2]) }
    : null;
}

export const isPrivateFile = (value: string | null | undefined) =>
  !!value && value.startsWith("private:");

/** A short-lived link to a private file. Admin only; RLS enforces that. */
export async function signedUrl(value: string) {
  const file = parseStored(value);
  if (!file) throw new Error("This file cannot be opened.");
  const { data, error } = await db()
    .storage.from(file.bucket)
    .createSignedUrl(file.path, 300);
  if (error || !data) throw error ?? new Error("The link could not be made.");
  return data.signedUrl;
}

/** Every column that can hold an uploaded file or an embedded image. */
const REFERENCES: [table: string, column: string][] = [
  ["announcements", "image_url"],
  ["announcements", "attachment_url"],
  ["announcements", "body"],
  ["blogs", "image_url"],
  ["blogs", "body"],
  ["sk_officials", "image_url"],
  ["projects", "image_url"],
  ["projects", "document_url"],
  ["budgets", "resolution_url"],
  ["documents", "file_url"],
  ["financial_transactions", "attachment_url"],
];

/**
 * Removes an uploaded file only when no record, trashed ones included, still
 * points at it. File names are random, so matching on the name is exact.
 * Best effort: a failure leaves the file in place, never deletes by mistake.
 */
export async function removeIfUnreferenced(value: string | null | undefined) {
  const file = parseStored(value);
  if (!file) return false;
  const client = db();
  try {
    const checks = await Promise.all(
      REFERENCES.map(([table, column]) =>
        client
          .from(table)
          .select("id", { count: "exact", head: true })
          .ilike(column, `%${file.path}%`),
      ),
    );
    // If any check failed we cannot prove the file is unused, so keep it.
    if (checks.some((check) => check.error || (check.count ?? 0) > 0)) {
      return false;
    }
    const { error } = await client.storage.from(file.bucket).remove([file.path]);
    return !error;
  } catch {
    return false;
  }
}

/** Image links written inside structured text, e.g. ![alt](url "caption"). */
export function imagesInText(text: string | null | undefined) {
  return [...(text ?? "").matchAll(/!\[[^\]]*\]\((\S+?)(?:\s+"[^"]*")?\)/g)].map(
    (match) => match[1],
  );
}
