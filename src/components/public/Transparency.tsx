"use client";

import { useState } from "react";
import { T } from "@/components/T";
import { FinanceSummary } from "@/components/charts/FinanceSummary";
import { RecordTable } from "@/components/pages/RecordTable";
import { Markup } from "@/components/ui/Markup";
import { Modal } from "@/components/ui/Modal";
import { Async } from "@/components/ui/States";
import { fiscalYears, sum } from "@/lib/finance";
import { formatDate, money, safeUrl } from "@/lib/format";
import { isPrivateFile } from "@/lib/storage";
import { thumbStyle } from "@/lib/thumb";
import { useQuery } from "@/lib/query";
import { loadFinances, type Finances } from "@/lib/records";

type Detail = {
  title: string;
  /** Structured text shown above the facts. */
  body: string;
  /** Rows with no value are left out. */
  facts: [string, string | null][];
  image?: string | null;
  links: { label: string; url: string | null; download?: boolean }[];
};

/** Keeps drafts and Trash off the public page even when an admin is viewing it. */
function publishedOnly(data: Finances): Finances {
  const budgets = data.budgets.filter((item) => item.published);
  const ids = new Set(budgets.map((item) => item.id));
  return {
    budgets,
    allocations: data.allocations.filter((item) => ids.has(item.budget_id)),
    transactions: data.transactions.filter((item) => item.published),
    projects: data.projects.filter((item) => item.published),
    documents: data.documents.filter((item) => item.published),
  };
}

const yearOf = (date: string | null) => (date ? Number(date.slice(0, 4)) : null);

/** A download link for a public file (Supabase saves it instead of opening it). */
const downloadUrl = (url: string) =>
  `${url}${url.includes("?") ? "&" : "?"}download=`;

const section = (heading: string, text: string | null | undefined) =>
  text?.trim() ? `## ${heading}\n\n${text.trim()}` : "";

const Empty = () => (
  <p className="state">
    <T tl="Wala pang tala para sa taong ito." en="No records for this year yet." />
  </p>
);

export function Transparency() {
  const [selected, setSelected] = useState<Detail | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const { data, error, loading, reload } = useQuery(async (client) =>
    publishedOnly(await loadFinances(client)),
  );

  // Years that have a budget, a transaction, or a dated document.
  const years = data
    ? [
        ...new Set([
          ...fiscalYears(data.budgets, data.transactions),
          ...data.documents.flatMap((item) => item.fiscal_year ?? []),
        ]),
      ].sort((a, b) => b - a)
    : [];
  const year = chosen && years.includes(chosen) ? chosen : years[0];

  const body = () => {
    if (!data || year === undefined) return null;

    const budget = data.budgets.find((item) => item.fiscal_year === year);
    const allocations = data.allocations.filter(
      (item) => item.budget_id === budget?.id,
    );
    const allocationName = (id: string | null) =>
      data.allocations.find((item) => item.id === id)?.category ?? null;
    const projectName = (id: string | null) =>
      data.projects.find((item) => item.id === id)?.name ?? null;

    // Each list shows the selected year only, so years are never mixed.
    const transactions = data.transactions.filter(
      (item) => yearOf(item.occurred_on) === year,
    );
    const spentOn = (id: string) =>
      sum(
        transactions
          .filter((item) => item.type === "expense" && item.allocation_id === id)
          .map((item) => Number(item.amount)),
      );
    const projects = data.projects.filter((item) => {
      const linked = data.allocations.find((entry) => entry.id === item.allocation_id);
      const linkedYear = linked
        ? data.budgets.find((entry) => entry.id === linked.budget_id)?.fiscal_year
        : null;
      if (linkedYear) return linkedYear === year;
      const start = yearOf(item.start_date);
      const end = yearOf(item.end_date);
      // A project with no dates has no year to belong to, so it is always listed.
      if (start === null && end === null) return true;
      return (start ?? end!) <= year && year <= (end ?? start!);
    });
    const documents = data.documents.filter(
      (item) => item.fiscal_year === year || item.fiscal_year === null,
    );

    return (
      <>
        {budget && (
          <>
            <h2 className="list-title">Budget · FY {year}</h2>
            <RecordTable
              caption="Approved annual budget"
              columns={["Fiscal year", "Approved budget", "Source of funds", "Approved on"]}
              rows={[
                {
                  key: budget.id,
                  cells: [
                    String(budget.fiscal_year),
                    money(Number(budget.total_amount)),
                    budget.source_of_funds || "—",
                    formatDate(budget.approval_date),
                  ],
                  onSelect: () =>
                    setSelected({
                      title: `Fiscal year ${budget.fiscal_year} budget`,
                      body: section("Notes", budget.notes),
                      facts: [
                        ["Approved budget", money(Number(budget.total_amount))],
                        ["Source of funds", budget.source_of_funds],
                        [
                          "Approval date",
                          budget.approval_date ? formatDate(budget.approval_date) : null,
                        ],
                      ],
                      links: [
                        { label: "Open approval document", url: budget.resolution_url },
                        {
                          label: "Download",
                          url: budget.resolution_url,
                          download: true,
                        },
                      ],
                    }),
                },
              ]}
            />
            {allocations.length > 0 && (
              <>
                <h2 className="list-title">Allocations · FY {year}</h2>
                <RecordTable
                  caption="Budget allocations"
                  columns={["Category", "Allocated", "Spent", "ABYIP reference"]}
                  rows={allocations.map((item) => ({
                    key: item.id,
                    cells: [
                      item.category,
                      money(Number(item.amount)),
                      money(spentOn(item.id)),
                      item.abyip_reference || "—",
                    ],
                    onSelect: () =>
                      setSelected({
                        title: item.category,
                        body: section("Expected result", item.expected_result),
                        facts: [
                          ["Fiscal year", String(year)],
                          ["Allocated", money(Number(item.amount))],
                          ["Spent so far", money(spentOn(item.id))],
                          ["ABYIP reference", item.abyip_reference],
                        ],
                        links: [],
                      }),
                  }))}
                />
              </>
            )}
          </>
        )}

        <h2 className="list-title">Expenses and funds · FY {year}</h2>
        {transactions.length ? (
          <RecordTable
            caption="Funds received and expenses"
            columns={["Description", "Type", "Amount", "Date"]}
            rows={transactions.map((item) => {
              const type = item.type === "income" ? "Received" : "Expense";
              // Receipts and vouchers are private; only a public file is linked.
              const attachment = isPrivateFile(item.attachment_url)
                ? null
                : item.attachment_url;
              return {
                key: item.id,
                cells: [
                  item.description,
                  type,
                  money(Number(item.amount)),
                  formatDate(item.occurred_on),
                ],
                onSelect: () =>
                  setSelected({
                    title: item.description,
                    body: "",
                    facts: [
                      ["Type", type],
                      ["Amount", money(Number(item.amount))],
                      ["Date", formatDate(item.occurred_on)],
                      ["Source of funds", item.type === "income" ? item.source : null],
                      ["Payee or purpose", item.type === "expense" ? item.payee : null],
                      ["Allocation", allocationName(item.allocation_id)],
                      ["Project", projectName(item.project_id)],
                    ],
                    links: [{ label: "Open attachment", url: attachment }],
                  }),
              };
            })}
          />
        ) : (
          <Empty />
        )}

        <h2 className="list-title">Projects and programs · FY {year}</h2>
        {projects.length ? (
          <RecordTable
            caption="Projects and programs"
            columns={["Project", "Status", "Budget", "Start"]}
            rows={projects.map((item) => ({
              key: item.id,
              cells: [
                item.name,
                item.status,
                money(Number(item.budget)),
                formatDate(item.start_date),
              ],
              onSelect: () =>
                setSelected({
                  title: item.name,
                  body: [
                    item.description,
                    section("Objectives", item.objectives),
                    section("Expected output", item.expected_output),
                    section("Actual output", item.actual_output),
                  ]
                    .filter(Boolean)
                    .join("\n\n"),
                  image: item.image_url,
                  facts: [
                    ["Status", item.status],
                    ["Budget", money(Number(item.budget))],
                    [
                      "Actual expenditure",
                      item.actual_expenditure === null
                        ? null
                        : money(Number(item.actual_expenditure)),
                    ],
                    ["Start", formatDate(item.start_date)],
                    ["End", formatDate(item.end_date)],
                    ["Location", item.location],
                    ["Beneficiaries", item.beneficiaries],
                    ["Allocation", allocationName(item.allocation_id)],
                  ],
                  links: [{ label: "Open supporting document", url: item.document_url }],
                }),
            }))}
          />
        ) : (
          <Empty />
        )}

        <h2 className="list-title">Reports and documents · FY {year}</h2>
        {documents.length ? (
          <RecordTable
            caption="Financial reports and documents"
            columns={["Document", "Type", "Period", "Year"]}
            rows={documents.map((item) => ({
              key: item.id,
              cells: [
                item.title,
                item.category,
                item.reporting_period ?? "—",
                item.fiscal_year ?? "—",
              ],
              onSelect: () =>
                setSelected({
                  title: item.title,
                  body: item.description,
                  facts: [
                    ["Type", item.category],
                    ["Fiscal year", item.fiscal_year ? String(item.fiscal_year) : null],
                    ["Reporting period", item.reporting_period],
                    ["Reference number", item.reference_no],
                    ["Uploaded", formatDate(item.created_at)],
                  ],
                  links: [
                    { label: "View document", url: item.file_url },
                    { label: "Download", url: item.file_url, download: true },
                  ],
                }),
            }))}
          />
        ) : (
          <Empty />
        )}
      </>
    );
  };

  return (
    <Async loading={loading} error={error} empty={!data} onRetry={reload}>
      {data && (
        <div className="transparency">
          <FinanceSummary
            data={data}
            year={year}
            years={years}
            onYearChange={setChosen}
          />
          {body()}
        </div>
      )}

      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          {selected.image && (
            <div
              className="thumb modal-image"
              role="img"
              aria-label={selected.title}
              style={thumbStyle(selected.image)}
            />
          )}
          {selected.body && <Markup text={selected.body} />}
          <dl className="modal-facts">
            {selected.facts
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div className="modal-fact" key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
          {selected.links.map((link) => {
            const url = safeUrl(link.url);
            return (
              url && (
                <p key={link.label}>
                  <a
                    className="text-button"
                    href={link.download ? downloadUrl(url) : url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {link.label} ↗
                  </a>
                </p>
              )
            );
          })}
        </Modal>
      )}
    </Async>
  );
}
