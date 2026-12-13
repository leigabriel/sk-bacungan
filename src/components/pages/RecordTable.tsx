import type { ReactNode } from "react";

type RecordTableProps = {
  caption: string;
  columns: string[];
  rows: { key: string; cells: ReactNode[]; onSelect: () => void }[];
};

/** Dense ruled list used by the Officials and Transparency pages. */
export function RecordTable({ caption, columns, rows }: RecordTableProps) {
  return (
    <table className="records" data-reveal>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          {columns.map((column) => (
            <th scope="col" key={column}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          // The button in the first cell gives keyboard users the same action.
          <tr key={row.key} onClick={row.onSelect}>
            {row.cells.map((cell, index) => (
              <td key={columns[index]} data-label={columns[index]}>
                {index === 0 ? (
                  <button
                    type="button"
                    className="cell-trigger"
                    aria-haspopup="dialog"
                  >
                    {cell}
                  </button>
                ) : (
                  cell
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
