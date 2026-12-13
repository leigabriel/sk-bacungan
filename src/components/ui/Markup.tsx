import type { ReactNode } from "react";

function inline(text: string): ReactNode[] {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .map((part, index) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <strong key={index}>{part.slice(2, -2)}</strong>
      ) : (
        part
      ),
    );
}

/**
 * Structured text: blank lines separate blocks, "## " starts a heading, "- "
 * starts a list item, and **text** is bold. No HTML is ever interpreted.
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
          return <p key={index}>{inline(block)}</p>;
        })}
    </div>
  );
}
