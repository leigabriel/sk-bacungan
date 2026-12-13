import { db } from "@/lib/supabase/client";

export const uploadRules = {
  media: {
    accept: "image/jpeg,image/png,image/webp,image/gif",
    maxBytes: 5 * 1024 * 1024,
  },
  documents: {
    accept: ".pdf,.jpg,.jpeg,.png,.docx,.xlsx",
    maxBytes: 10 * 1024 * 1024,
  },
};

/** Uploads a file under a random name and returns its public link. */
export async function upload(bucket: keyof typeof uploadRules, file: File) {
  const { maxBytes } = uploadRules[bucket];
  if (file.size > maxBytes) {
    throw new Error(`Files must be ${maxBytes / 1024 / 1024} MB or smaller.`);
  }
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const path = `${crypto.randomUUID()}.${extension}`;
  const storage = db().storage.from(bucket);
  const { error } = await storage.upload(path, file);
  if (error) throw error;
  return storage.getPublicUrl(path).data.publicUrl as string;
}
