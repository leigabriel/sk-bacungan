"use client";

import Link from "next/link";
import { Calendar, Export } from "reicon-react";
import { Kpi } from "@/components/admin/Kpi";
import { StatusPill } from "@/components/admin/ResourceManager";
import { BarList, Donut, SeriesChart } from "@/components/charts/Charts";
import { Async } from "@/components/ui/States";
import type { ActivityLog, Announcement, Profile } from "@/lib/database";
import { fiscalYears, MONTHS, summarize } from "@/lib/finance";
import {
  downloadCsv,
  formatDate,
  formatDateTime,
  money,
  shortMoney,
} from "@/lib/format";
import { unwrap, useQuery } from "@/lib/query";
import { loadFinances, type Finances } from "@/lib/records";
import { useSession } from "@/lib/session";
import { byMonth } from "@/lib/stats";

type RecentAnnouncement = Pick<
  Announcement,
  "id" | "title" | "status" | "published_at" | "created_at"
>;

type Overview = {
  residents: Pick<Profile, "created_at">[];
  announcements: RecentAnnouncement[];
  officials: { created_at: string }[];
  blogs: { published_at: string | null }[];
  logs: ActivityLog[];
  finances: Finances;
};

const actions = [
  ["/admin/announcements?new=1", "New announcement"],
  ["/admin/blogs?new=1", "Write an article"],
  ["/admin/officials?new=1", "Add an official"],
  ["/admin/transparency", "Record finances"],
  ["/admin/community", "Review messages"],
];

const projectStatuses = ["planned", "ongoing", "completed", "cancelled"] as const;

export default function AdminOverview() {
  const { profile } = useSession();
  const { data, error, loading, reload } = useQuery<Overview>(async (client) => {
    const [residents, announcements, officials, blogs, logs, finances] =
      await Promise.all([
        client.from("profiles").select("created_at").eq("role", "resident"),
        client
          .from("announcements")
          .select("id,title,status,published_at,created_at")
          .order("created_at", { ascending: false }),
        client.from("sk_officials").select("created_at").eq("status", "published"),
        client.from("blogs").select("published_at").eq("status", "published"),
        client
          .from("activity_logs")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(6),
        loadFinances(client),
      ]);
    return {
      residents: unwrap(residents),
      announcements: unwrap(announcements),
      officials: unwrap(officials),
      blogs: unwrap(blogs),
      logs: unwrap(logs),
      finances,
    };
  });

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>
            Welcome back{profile?.first_name ? `, ${profile.first_name}` : ""}
          </h1>
          <p>Here is what is happening with the SK website.</p>
        </div>
        {data && <HeadActions data={data} />}
      </div>
      <Async loading={loading} error={error} empty={!data} onRetry={reload}>
        {data && <Body {...data} />}
      </Async>
    </>
  );
}

function figuresOf(finances: Finances) {
  const year = fiscalYears(finances.budgets, finances.transactions)[0];
  return year === undefined
    ? null
    : summarize(year, finances.budgets, finances.allocations, finances.transactions);
}

function counts(data: Overview) {
  const published = data.announcements.filter((item) => item.status === "published");
  const { finances } = data;
  const records = [
    ...finances.budgets.map((item) => item.created_at),
    ...finances.transactions.map((item) => item.created_at),
    ...finances.documents.map((item) => item.created_at),
  ];
  return {
    published,
    records,
    items: [
      {
        label: "Registered residents",
        value: data.residents.length,
        href: "/admin/residents",
        dates: data.residents.map((item) => item.created_at),
        note: "Accounts",
      },
      {
        label: "Published announcements",
        value: published.length,
        href: "/admin/announcements",
        dates: published.map((item) => item.published_at),
        note: "Live posts",
      },
      {
        label: "Published SK officials",
        value: data.officials.length,
        href: "/admin/officials",
        dates: data.officials.map((item) => item.created_at),
        note: "On website",
      },
      {
        label: "Published articles",
        value: data.blogs.length,
        href: "/admin/blogs",
        dates: data.blogs.map((item) => item.published_at),
        note: "Live posts",
      },
      {
        label: "Transparency records",
        value: records.length,
        href: "/admin/transparency",
        dates: records,
        note: "All records",
      },
    ],
  };
}

function HeadActions({ data }: { data: Overview }) {
  const today = new Date().toLocaleDateString("en-PH", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Manila",
  });

  const exportSummary = () => {
    const figures = figuresOf(data.finances);
    const rows: (string | number)[][] = [
      ["SK Bacungan overview", today],
      [],
      ["Metric", "Total", "Added this month"],
      ...counts(data).items.map((item) => [
        item.label,
        item.value,
        byMonth(item.dates).values.at(-1) ?? 0,
      ]),
    ];
    if (figures) {
      rows.push(
        [],
        [`Fiscal year ${figures.year}`, "Amount (PHP)"],
        ["Annual budget", figures.total],
        ["Allocated", figures.allocated],
        ["Funds received", figures.received],
        ["Expenditures", figures.spent],
        ["Remaining balance", figures.remaining],
      );
    }
    rows.push(
      [],
      ["Projects", "Count"],
      ...projectStatuses.map((status) => [
        status,
        data.finances.projects.filter((item) => item.status === status).length,
      ]),
    );
    downloadCsv("overview", rows);
  };

  return (
    <div className="admin-page-tools">
      <span className="date-chip">
        <Calendar size={18} aria-hidden="true" />
        {today}
      </span>
      <button type="button" className="button" onClick={exportSummary}>
        <Export size={18} aria-hidden="true" />
        Export CSV
      </button>
    </div>
  );
}

function Body(data: Overview) {
  const { finances, announcements, logs } = data;
  const { published, items } = counts(data);
  const figures = figuresOf(finances);
  const registrations = byMonth(data.residents.map((item) => item.created_at));
  const publications = byMonth(published.map((item) => item.published_at));

  return (
    <>
      <div className="kpis">
        {items.map((item) => (
          <Kpi
            key={item.label}
            label={item.label}
            value={item.value}
            href={item.href}
            note={item.note}
            series={byMonth(item.dates).values}
          />
        ))}
      </div>

      <div className="quick-actions">
        {actions.map(([href, label]) => (
          <Link className="button is-quiet" href={href} key={href}>
            {label}
          </Link>
        ))}
      </div>

      <div className="dash-grid dash-wide">
        <SeriesChart
          title={`Monthly funds in and out${figures ? `, ${figures.year}` : ""}`}
          labels={MONTHS}
          series={[
            { name: "Received", values: figures?.monthlyIncome ?? MONTHS.map(() => 0) },
            { name: "Spent", values: figures?.monthlyExpense ?? MONTHS.map(() => 0) },
          ]}
          format={shortMoney}
        />
        <Donut
          title="Budget utilization"
          value={figures?.spent ?? 0}
          total={figures?.total ?? 0}
          format={money}
        />
      </div>

      <div className="dash-grid dash-thirds">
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
        <BarList
          title="Project and program status"
          items={
            finances.projects.length
              ? projectStatuses.map((status) => ({
                  label: status,
                  value: finances.projects.filter((item) => item.status === status)
                    .length,
                }))
              : []
          }
        />
      </div>

      <div className="dash-grid dash-wide">
        <section className="panel">
          <header className="panel-head">
            <h2>Recent announcements</h2>
            <div className="panel-tools">
              <Link className="button is-quiet" href="/admin/announcements">
                View all
              </Link>
            </div>
          </header>
          {announcements.length ? (
            <div className="table-scroll">
              <table className="records">
                <thead>
                  <tr>
                    <th scope="col">Title</th>
                    <th scope="col">Status</th>
                    <th scope="col">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {announcements.slice(0, 5).map((item) => (
                    <tr key={item.id}>
                      <td data-label="Title">{item.title}</td>
                      <td data-label="Status">
                        <StatusPill value={item.status} />
                      </td>
                      <td data-label="Created">{formatDate(item.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="state">No announcements yet.</p>
          )}
        </section>

        <section className="panel">
          <header className="panel-head">
            <h2>Recent activity</h2>
            <div className="panel-tools">
              <Link className="button is-quiet" href="/admin/logs">
                View all
              </Link>
            </div>
          </header>
          <ul className="feed">
            {logs.map((log) => (
              <li key={log.id}>
                <span>
                  {log.actor_name} {log.action} {log.entity.replaceAll("_", " ")}:{" "}
                  {log.label}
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
