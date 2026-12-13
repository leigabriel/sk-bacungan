"use client";

import { useState } from "react";
import { T } from "@/components/T";
import { FinanceSummary } from "@/components/charts/FinanceSummary";
import { RecordTable } from "@/components/pages/RecordTable";
import { Modal } from "@/components/ui/Modal";
import { Async } from "@/components/ui/States";
import { formatDate, money, safeUrl } from "@/lib/format";
import { useQuery } from "@/lib/query";
import { loadFinances, type Finances } from "@/lib/records";

type Detail = {
  title: string;
  body: string;
  facts: [string, string][];
  url: string | null;
};

/** Keeps drafts off the public page even when an admin is viewing it. */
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

export function Transparency() {
  const [selected, setSelected] = useState<Detail | null>(null);
  const { data, error, loading, reload } = useQuery(async (client) =>
    publishedOnly(await loadFinances(client)),
  );

  return (
    <Async loading={loading} error={error} empty={!data} onRetry={reload}>
      {data && (
        <div className="transparency">
          <FinanceSummary data={data} />

          <h2 className="list-title">Expenses and funds</h2>
          {data.transactions.length ? (
            <RecordTable
              caption="Funds received and expenses"
              columns={["Description", "Type", "Amount", "Date"]}
              rows={data.transactions.map((item) => {
                const type = item.type === "income" ? "Received" : "Expense";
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
                        ["Source of funds", item.source || "—"],
                      ],
                      url: item.attachment_url,
                    }),
                };
              })}
            />
          ) : (
            <p className="state">
              <T tl="Wala pang tala." en="Nothing here yet." />
            </p>
          )}

          <h2 className="list-title">Projects and programs</h2>
          {data.projects.length ? (
            <RecordTable
              caption="Projects and programs"
              columns={["Project", "Status", "Budget", "Start"]}
              rows={data.projects.map((item) => ({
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
                    body: item.description,
                    facts: [
                      ["Status", item.status],
                      ["Budget", money(Number(item.budget))],
                      ["Start", formatDate(item.start_date)],
                      ["End", formatDate(item.end_date)],
                    ],
                    url: null,
                  }),
              }))}
            />
          ) : (
            <p className="state">
              <T tl="Wala pang tala." en="Nothing here yet." />
            </p>
          )}

          <h2 className="list-title">Reports and documents</h2>
          {data.documents.length ? (
            <RecordTable
              caption="Financial reports and documents"
              columns={["Document", "Category", "Year"]}
              rows={data.documents.map((item) => ({
                key: item.id,
                cells: [item.title, item.category, item.fiscal_year ?? "—"],
                onSelect: () =>
                  setSelected({
                    title: item.title,
                    body: item.description,
                    facts: [
                      ["Category", item.category],
                      ["Year", String(item.fiscal_year ?? "—")],
                    ],
                    url: item.file_url,
                  }),
              }))}
            />
          ) : (
            <p className="state">
              <T tl="Wala pang tala." en="Nothing here yet." />
            </p>
          )}
        </div>
      )}

      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          {selected.body && <p>{selected.body}</p>}
          <dl className="modal-facts">
            {selected.facts.map(([label, value]) => (
              <div className="modal-fact" key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {safeUrl(selected.url) && (
            <p>
              <a
                className="text-button"
                href={safeUrl(selected.url)!}
                target="_blank"
                rel="noreferrer"
              >
                <T tl="Buksan ang dokumento" en="Open document" /> ↗
              </a>
            </p>
          )}
        </Modal>
      )}
    </Async>
  );
}
