"use client";

import { useState } from "react";
import { Async } from "@/components/ui/States";
import type { Announcement, Profile } from "@/lib/database";
import { fiscalYears, summarize, sum } from "@/lib/finance";
import { downloadCsv, formatDate, fullName, money } from "@/lib/format";
import { unwrap, useQuery } from "@/lib/query";
import { loadFinances } from "@/lib/records";

const reports = [
  "Announcement activity",
  "Resident registrations",
  "Financial summary",
  "Projects and programs",
] as const;

export default function AdminReports() {
  const [report, setReport] = useState<(typeof reports)[number]>(reports[0]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const { data, error, loading, reload } = useQuery(async (client) => {
    const [announcements, residents, finances] = await Promise.all([
      client.from("announcements").select("*").order("created_at"),
      client
        .from("profiles")
        .select("*")
        .eq("role", "resident")
        .order("created_at"),
      loadFinances(client),
    ]);
    return {
      announcements: unwrap<Announcement[]>(announcements),
      residents: unwrap<Profile[]>(residents),
      finances,
    };
  });

  const within = (date: string) => {
    const day = new Date(date).toLocaleDateString("en-CA", {
      timeZone: "Asia/Manila",
    });
    return (!from || day >= from) && (!to || day <= to);
  };

  let head: string[] = [];
  let rows: (string | number)[][] = [];
  if (data) {
    const { finances } = data;
    if (report === "Announcement activity") {
      head = ["Title", "Status", "Created", "Published"];
      rows = data.announcements
        .filter((item) => within(item.created_at))
        .map((item) => [
          item.title,
          item.status,
          formatDate(item.created_at),
          formatDate(item.published_at),
        ]);
    } else if (report === "Resident registrations") {
      head = ["Name", "Email", "Status", "Registered"];
      rows = data.residents
        .filter((item) => within(item.created_at))
        .map((item) => [
          fullName(item),
          item.email,
          item.status,
          formatDate(item.created_at),
        ]);
    } else if (report === "Financial summary") {
      head = [
        "Fiscal year",
        "Budget",
        "Allocated",
        "Received",
        "Spent",
        "Remaining",
        "Used",
      ];
      rows = fiscalYears(finances.budgets, finances.transactions).map((year) => {
        const figures = summarize(
          year,
          finances.budgets,
          finances.allocations,
          finances.transactions,
        );
        return [
          year,
          money(figures.total),
          money(figures.allocated),
          money(figures.received),
          money(figures.spent),
          money(figures.remaining),
          figures.total ? `${figures.utilization.toFixed(1)}%` : "—",
        ];
      });
    } else {
      head = ["Project", "Status", "Start", "End", "Budget", "Spent"];
      rows = finances.projects.map((project) => [
        project.name,
        project.status,
        formatDate(project.start_date),
        formatDate(project.end_date),
        money(Number(project.budget)),
        money(
          sum(
            finances.transactions
              .filter(
                (item) =>
                  item.type === "expense" && item.project_id === project.id,
              )
              .map((item) => Number(item.amount)),
          ),
        ),
      ]);
    }
  }
  const dated =
    report === "Announcement activity" || report === "Resident registrations";

  return (
    <section className="panel report" aria-label={report}>
      <div className="tabs no-print" role="group" aria-label="Report">
        {reports.map((name) => (
          <button
            type="button"
            key={name}
            aria-pressed={report === name}
            onClick={() => setReport(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <header className="panel-head">
        <h2>{report}</h2>
        <div className="panel-tools no-print">
          {dated && (
            <>
              <label>
                From{" "}
                <input
                  type="date"
                  value={from}
                  onChange={(event) => setFrom(event.target.value)}
                />
              </label>
              <label>
                To{" "}
                <input
                  type="date"
                  value={to}
                  onChange={(event) => setTo(event.target.value)}
                />
              </label>
            </>
          )}
          <button
            type="button"
            className="button is-quiet"
            disabled={!rows.length}
            onClick={() =>
              downloadCsv(report.toLowerCase().replaceAll(" ", "-"), [
                head,
                ...rows,
              ])
            }
          >
            Export CSV
          </button>
          <button type="button" className="button" onClick={() => window.print()}>
            Print
          </button>
        </div>
      </header>
      <Async
        loading={loading}
        error={error}
        empty={rows.length === 0}
        onRetry={reload}
        emptyText="No records for this report."
      >
        <div className="table-scroll">
          <table className="records">
            <thead>
              <tr>
                {head.map((label) => (
                  <th scope="col" key={label}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index}>
                  {row.map((cell, column) => (
                    <td key={head[column]} data-label={head[column]}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="state">
          {rows.length} {rows.length === 1 ? "row" : "rows"}
        </p>
      </Async>
    </section>
  );
}
