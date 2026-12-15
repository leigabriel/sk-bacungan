import Link from "next/link";

/** Six small bars for the last six months; the latest one is solid. */
function Spark({ values }: { values: number[] }) {
  const max = Math.max(1, ...values);
  return (
    <span className="spark" aria-hidden="true">
      {values.map((value, index) => (
        <i
          key={index}
          className={index === values.length - 1 ? "is-now" : undefined}
          style={{ height: `${Math.max(8, (value / max) * 100)}%` }}
        />
      ))}
    </span>
  );
}

type KpiProps = {
  label: string;
  value: number | string;
  href: string;
  series: number[];
  note: string;
};

export function Kpi({ label, value, href, series, note }: KpiProps) {
  const latest = series[series.length - 1] ?? 0;
  return (
    <div className="kpi">
      <p className="kpi-label">{label}</p>
      <div className="kpi-body">
        <Link href={href}>{value}</Link>
        <Spark values={series} />
      </div>
      <p className="kpi-note">
        <span>{note}</span>
        <b className={latest > 0 ? "is-up" : undefined}>
          {latest > 0 ? "+" : ""}
          {latest} this month
        </b>
      </p>
    </div>
  );
}
