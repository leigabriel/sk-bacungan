"use client";

import { useState, type ReactNode } from "react";

export type Column<T> = {
  label: string;
  value: (row: T) => string | number;
  render?: (row: T) => ReactNode;
};

type DataTableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  actions?: (row: T) => ReactNode;
  /**
   * Clicking a row opens it read-only. Buttons and links inside the row keep
   * their own action, and a click never edits or deletes.
   */
  onRowOpen?: (row: T) => void;
};

const PAGE = 15;

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  actions,
  onRowOpen,
}: DataTableProps<T>) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages - 1);

  return (
    <>
      <div className="table-scroll">
        <table className="records">
          <thead>
            <tr>
              {columns.map((column) => (
                <th scope="col" key={column.label}>
                  {column.label}
                </th>
              ))}
              {actions && <th scope="col">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows.slice(current * PAGE, (current + 1) * PAGE).map((row) => (
              <tr
                key={rowKey(row)}
                className={onRowOpen ? "is-openable" : undefined}
                onClick={
                  onRowOpen
                    ? (event) => {
                        const target = event.target as HTMLElement;
                        if (!target.closest("button, a, input, select, label")) {
                          onRowOpen(row);
                        }
                      }
                    : undefined
                }
              >
                {columns.map((column) => (
                  <td key={column.label} data-label={column.label}>
                    {column.render ? column.render(row) : column.value(row)}
                  </td>
                ))}
                {actions && (
                  <td data-label="Actions">
                    <div className="row-actions">{actions(row)}</div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="pager">
          <button
            type="button"
            className="button is-quiet"
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
          >
            Previous
          </button>
          <span>
            Page {current + 1} of {pages}
          </span>
          <button
            type="button"
            className="button is-quiet"
            disabled={current === pages - 1}
            onClick={() => setPage(current + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}
