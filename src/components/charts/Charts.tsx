"use client";

import type { CSSProperties } from "react";

/**
 * Blue and red from the site gradient, checked for colour-blind separation.
 * The admin dashboard overrides these variables with black and gray.
 */
export const SERIES_COLORS = [
  "var(--series-1, #2b3cc4)",
  "var(--series-2, #d0343d)",
];

type Format = (value: number) => string;
const plain: Format = (value) => value.toLocaleString("en-PH");

type SeriesChartProps = {
  title: string;
  labels: string[];
  series: { name: string; values: number[] }[];
  format?: Format;
  type?: "bar" | "line";
};

function DataTable({
  labels,
  series,
  format,
}: {
  labels: string[];
  series: SeriesChartProps["series"];
  format: Format;
}) {
  return (
    <details className="chart-data">
      <summary>View as table</summary>
      <table>
        <thead>
          <tr>
            <th scope="col">Label</th>
            {series.map((item) => (
              <th scope="col" key={item.name}>
                {item.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((label, index) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {series.map((item) => (
                <td key={item.name}>{format(item.values[index] ?? 0)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

/** Columns or lines over categories, sharing one axis that starts at zero. */
export function SeriesChart({
  title,
  labels,
  series,
  format = plain,
  type = "bar",
}: SeriesChartProps) {
  const max = Math.max(0, ...series.flatMap((item) => item.values));
  const percent = (value: number) => (max ? (value / max) * 100 : 0);

  return (
    <figure className="chart">
      <figcaption>{title}</figcaption>
      {max === 0 ? (
        <p className="state">No records to chart yet.</p>
      ) : (
        <>
          {series.length > 1 && (
            <ul className="chart-legend">
              {series.map((item, index) => (
                <li key={item.name}>
                  <i style={{ background: SERIES_COLORS[index] }} />
                  {item.name}
                </li>
              ))}
            </ul>
          )}
          <p className="chart-max">{format(max)}</p>
          <div className="chart-plot" role="img" aria-label={title}>
            {type === "line" && (
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                {series.map((item, index) => (
                  <polyline
                    key={item.name}
                    fill="none"
                    style={{ stroke: SERIES_COLORS[index] }}
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                    points={item.values
                      .map(
                        (value, position) =>
                          `${((position + 0.5) / labels.length) * 100},${100 - percent(value)}`,
                      )
                      .join(" ")}
                  />
                ))}
              </svg>
            )}
            {labels.map((label, position) => (
              <div className="chart-slot" key={label} tabIndex={0}>
                {series.map((item, index) => {
                  const height = `${percent(item.values[position] ?? 0)}%`;
                  const color = SERIES_COLORS[index];
                  return type === "bar" ? (
                    <span
                      key={item.name}
                      className="chart-bar"
                      style={{ height, background: color }}
                    />
                  ) : (
                    <span
                      key={item.name}
                      className="chart-dot"
                      style={{ bottom: height, background: color }}
                    />
                  );
                })}
                <span className="chart-tip">
                  <b>{label}</b>
                  {series.map((item) => (
                    <span key={item.name}>
                      {item.name}: {format(item.values[position] ?? 0)}
                    </span>
                  ))}
                </span>
              </div>
            ))}
          </div>
          <div className="chart-axis" aria-hidden="true">
            {labels.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
          <DataTable labels={labels} series={series} format={format} />
        </>
      )}
    </figure>
  );
}

/** Horizontal bars with the value written beside each label. */
export function BarList({
  title,
  items,
  format = plain,
}: {
  title: string;
  items: { label: string; value: number; note?: string }[];
  format?: Format;
}) {
  const max = Math.max(0, ...items.map((item) => item.value));

  return (
    <figure className="chart">
      <figcaption>{title}</figcaption>
      {items.length === 0 ? (
        <p className="state">No records to chart yet.</p>
      ) : (
        <ul className="bar-list">
          {items.map((item) => (
            <li key={item.label}>
              <p>
                <span>{item.label}</span>
                <span>
                  {format(item.value)}
                  {item.note && <small> · {item.note}</small>}
                </span>
              </p>
              <i style={{ width: `${max ? (item.value / max) * 100 : 0}%` }} />
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}

/** One share of a whole, such as budget used. */
export function Donut({
  title,
  value,
  total,
  format = plain,
}: {
  title: string;
  value: number;
  total: number;
  format?: Format;
}) {
  const share = total > 0 ? (value / total) * 100 : 0;
  const arc = Math.min(share, 100);

  return (
    <figure className="chart">
      <figcaption>{title}</figcaption>
      {total <= 0 ? (
        <p className="state">Add an annual budget to see this.</p>
      ) : (
        <div className="donut">
          <svg viewBox="0 0 42 42" role="img" aria-label={`${share.toFixed(1)}%`}>
            <circle cx="21" cy="21" r="15.915" className="donut-track" />
            {arc > 0 && (
              <circle
                cx="21"
                cy="21"
                r="15.915"
                className="donut-value"
                style={{ strokeDasharray: `${arc} ${100 - arc}` } as CSSProperties}
              />
            )}
          </svg>
          <p>
            <strong>{share.toFixed(1)}%</strong>
            <span>
              {format(value)} of {format(total)}
            </span>
            {share > 100 && <span className="is-error">Over budget</span>}
          </p>
        </div>
      )}
    </figure>
  );
}
