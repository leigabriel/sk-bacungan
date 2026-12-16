import { safeUrl } from "@/lib/format";

/** Background style for an uploaded image; keeps the gradient when empty. */
export function thumbStyle(url: string | null) {
  const safe = safeUrl(url);
  return safe
    ? { backgroundImage: `url(${JSON.stringify(safe)})` }
    : undefined;
}

/** Plain text preview of structured content. */
export function preview(text: string, length = 160) {
  const plain = text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^(## |- |\d+\. )/gm, "")
    .replaceAll("**", "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > length ? `${plain.slice(0, length).trimEnd()}…` : plain;
}
