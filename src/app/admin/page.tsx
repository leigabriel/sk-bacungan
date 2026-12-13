"use client";

import Link from "next/link";
import { BarList, Donut, SeriesChart } from "@/components/charts/Charts";
import { Async } from "@/components/ui/States";
import type { ActivityLog, Announcement, Blog, Profile } from "@/lib/database";
import { fiscalYears, MONTHS, summarize } from "@/lib/finance";
import { formatDate, formatDateTime, money, shortMoney } from "@/lib/format";
import { unwrap, useQuery } from "@/lib/query";
import { loadFinances } from "@/lib/records";
import { byMonth } from "@/lib/stats";

const actions = [
  ["/admin/announcements?new=1", "New announcement"],
  ["/admin/blogs?new=1", "Write an article"],
  ["/admin/officials?new=1", "Add an official"],
  ["/admin/transparency", "Record finances"],
  ["/admin/community", "Review messages"],
];

export default function AdminOverview() {
  const { data, error, loading, reload } = useQuery(async (client) => {
    const [residents, announcements, officials, blogs, logs, finances] =
      await Promise.all([
        client.from("profiles").select("created_at").eq("role", "resident"),
        client
          .from("announcements")
          .select("id,title,status,published_at,created_at")
          .order("created_at", { ascending: false }),
        client.from("sk_officials").select("id").eq("status", "published"),
        client.from("blogs").select("id").eq("status", "published"),
        client
          .from("activity_logs")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(6),
        loadFinances(client),
      ]);
    return {
      residents: unwrap<Pick<Profile, "created_at">[]>(residents),
      announcements: unwrap<OverviewAnnouncement[]>(announcements),
      officials: unwrap<{ id: string }[]>(officials),
      blogs: unwrap<Pick<Blog, "id">[]>(blogs),
      logs: unwrap<ActivityLog[]>(logs),
      finances,
    };
  });

  return (
    <Async loading={loading} error={error} empty={!data} onRetry={reload}>
      {data && <Overview {...data} />}
    </Async>
  );
}

type OverviewAnnouncement = Pick<
  Announcement,
  "id" | "title" | "status" | "published_at" | "created_at"
>;

type OverviewProps = {
  residents: Pick<Profile, "created_at">[];
  announcements: OverviewAnnouncement[];
  officials: { id: string }[];
  blogs: Pick<Blog, "id">[];
  logs: ActivityLog[];
  finances: Awaited<ReturnType<typeof loadFinances>>;
};

function Overview({
  residents,
  announcements,
  officials,
  blogs,
  logs,
  finances,
}: OverviewProps) {
  const published = announcements.filter((item) => item.status === "published");
  const records =
    finances.budgets.length +
    finances.transactions.length +
    finances.documents.length;
  const year = fiscalYears(finances.budgets, finances.transactions)[0];
  const figures =
    year === undefined
      ? null
      : summarize(
          year,
          finances.budgets,
          finances.allocations,
          finances.transactions,
        );
  const registrations = byMonth(residents.map((item) => item.created_at));
  const publications = byMonth(published.map((item) => item.published_at));

  return (
    <>
      <dl className="figures">
        {[
          ["Registered residents", residents.length, "/admin/residents"],
          ["Published announcements", published.length, "/admin/announcements"],
          ["Published SK officials", officials.length, "/admin/officials"],
          ["Published articles", blogs.length, "/admin/blogs"],
          ["Transparency records", records, "/admin/transparency"],
        ].map(([label, value, href]) => (
          <div className="figure" key={label}>
            <dt>{label}</dt>
            <dd>
              <Link href={String(href)}>{value}</Link>
            </dd>
          </div>
        ))}
      </dl>

      <div className="quick-actions">
        {actions.map(([href, label]) => (
          <Link className="button is-quiet" href={href} key={href}>
            {label}
          </Link>
        ))}
      </div>

      <div className="chart-grid">
        <SeriesChart
          title="Resident registrations"
          labels={registrations.labels}
          series={[{ name: "Registrations", values: registrations.values }]}
        />
        <SeriesChart
          type="line"
          title="Announcements published"
          labels={publications.labels}
          series={[{ name: "Published", values: publications.values }]}
        />
        <SeriesChart
          title={`Monthly funds in and out${year ? `, ${year}` : ""}`}
          labels={MONTHS}
          series={[
            {
              name: "Received",
              values: figures?.monthlyIncome ?? MONTHS.map(() => 0),
            },
            {
              name: "Spent",
              values: figures?.monthlyExpense ?? MONTHS.map(() => 0),
            },
          ]}
          format={shortMoney}
        />
        <Donut
          title="Budget utilization"
          value={figures?.spent ?? 0}
          total={figures?.total ?? 0}
          format={money}
        />
        <BarList
          title="Project and program status"
          items={(["planned", "ongoing", "completed", "cancelled"] as const)
            .map((status) => ({
              label: status,
              value: finances.projects.filter((item) => item.status === status)
                .length,
            }))
            .filter(() => finances.projects.length > 0)}
        />
      </div>

      <div className="chart-grid">
        <section className="panel">
          <header className="panel-head">
            <h2>Recent announcements</h2>
          </header>
          <ul className="feed">
            {announcements.slice(0, 5).map((item) => (
              <li key={item.id}>
                <span>{item.title}</span>
                <small>
                  {item.status} · {formatDate(item.created_at)}
                </small>
              </li>
            ))}
            {!announcements.length && <li>No announcements yet.</li>}
          </ul>
        </section>
        <section className="panel">
          <header className="panel-head">
            <h2>Recent activity</h2>
          </header>
          <ul className="feed">
            {logs.map((log) => (
              <li key={log.id}>
                <span>
                  {log.actor_name} {log.action} {log.entity.replaceAll("_", " ")}
                  : {log.label}
                </span>
                <small>{formatDateTime(log.created_at)}</small>
              </li>
            ))}
            {!logs.length && <li>No activity yet.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
