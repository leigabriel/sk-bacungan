import type { ReactNode } from "react";
import { safeUrl } from "@/lib/format";

const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const href = safeUrl(link[2]);
      // An unsafe address (such as javascript:) is shown as plain text.
      return href ? (
        <a key={index} href={href} target="_blank" rel="noopener noreferrer">
          {link[1]}
        </a>
      ) : (
        link[1]
      );
    }
    return part;
  });
}

const IMAGE = /^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)$/;

/**
 * Structured text. Blank lines separate blocks. "## " starts a heading, "- "
 * a bullet, "1. " a numbered item, **text** is bold, [text](https://…) is a
 * link, and ![alt](https://… "caption | credit") is an image. Everything is
 * built as React elements, so no HTML in the text is ever interpreted.
 */
export function Markup({ text }: { text: string }) {
  return (
    <div className="markup">
      {text
        .replace(/\r/g, "")
        .split(/\n{2,}/)
        .filter((block) => block.trim())
        .map((block, index) => {
          const lines = block.split("\n");
          const image = lines.length === 1 ? lines[0].match(IMAGE) : null;
          const source = image ? safeUrl(image[2]) : null;
          if (image && source) {
            const [caption, credit] = (image[3] ?? "")
              .split("|")
              .map((part) => part.trim());
            return (
              <figure className="markup-figure" key={index}>
                <div
                  className="thumb markup-image"
                  role="img"
                  aria-label={image[1] || caption || "Article image"}
                  style={{ backgroundImage: `url(${JSON.stringify(source)})` }}
                />
                {(caption || credit) && (
                  <figcaption>
                    {caption}
                    {caption && credit && " "}
                    {credit && <small>Credit: {credit}</small>}
                  </figcaption>
                )}
              </figure>
            );
          }
          if (lines[0].startsWith("## ")) {
            return (
              <div key={index}>
                <h3>{inline(lines[0].slice(3))}</h3>
                {lines.length > 1 && <p>{inline(lines.slice(1).join("\n"))}</p>}
              </div>
            );
          }
          if (lines.every((line) => line.startsWith("- "))) {
            return (
              <ul key={index}>
                {lines.map((line, item) => (
                  <li key={item}>{inline(line.slice(2))}</li>
                ))}
              </ul>
            );
          }
          if (lines.every((line) => /^\d+\. /.test(line))) {
            return (
              <ol key={index}>
                {lines.map((line, item) => (
                  <li key={item}>{inline(line.replace(/^\d+\. /, ""))}</li>
                ))}
              </ol>
            );
          }
          return <p key={index}>{inline(block)}</p>;
        })}
    </div>
  );
}

/** Minutes to read, worked out from the text; never stored. */
export function readingMinutes(text: string) {
  const words = text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
