"use client";

import { useState } from "react";
import { ResourceManager, StatusPill } from "@/components/admin/ResourceManager";
import { FinanceSummary } from "@/components/charts/FinanceSummary";
import { Async } from "@/components/ui/States";
import type {
  Allocation,
  Budget,
  Project,
  SkDocument,
  Transaction,
} from "@/lib/database";
import { formatDate, money } from "@/lib/format";
import { useQuery } from "@/lib/query";
import { loadFinances } from "@/lib/records";

const tabs = [
  "Summary",
  "Budgets",
  "Allocations",
  "Funds and expenses",
  "Projects",
  "Documents",
] as const;

const publishedField = {
  name: "published",
  label: "Publish on the website",
  type: "checkbox",
} as const;

const publishedColumn = <T extends { published: boolean }>() => ({
  label: "Status",
  value: (row: T) => (row.published ? "published" : "draft"),
  render: (row: T) => (
    <StatusPill value={row.published ? "published" : "draft"} />
  ),
});

export default function AdminTransparency() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Summary");
  const { data, error, loading, reload } = useQuery(loadFinances, tab);

  const yearOf = (budgetId: string) =>
    data?.budgets.find((budget) => budget.id === budgetId)?.fiscal_year ?? "—";
  const allocationName = (id: string | null) => {
    const found = data?.allocations.find((item) => item.id === id);
    return found ? `${yearOf(found.budget_id)} · ${found.category}` : "";
  };
  const projectName = (id: string | null) =>
    data?.projects.find((item) => item.id === id)?.name ?? "";

  return (
    <>
      <div className="tabs" role="group" aria-label="Transparency sections">
        {tabs.map((name) => (
          <button
            type="button"
            key={name}
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
      </div>

      {tab === "Summary" && (
        <Async
          loading={loading}
          error={error}
          empty={!data}
          onRetry={reload}
        >
          {data && (
            <>
              <p className="state">
                These figures include unpublished records. The public page counts
                published ones only.
              </p>
              <FinanceSummary data={data} />
            </>
          )}
        </Async>
      )}

      {tab === "Budgets" && (
        <ResourceManager<Budget>
          table="budgets"
          title="Annual budgets"
          item="Budget"
          publishing="flag"
          onChange={reload}
          order={{ column: "fiscal_year" }}
          fields={[
            {
              name: "fiscal_year",
              label: "Fiscal year",
              type: "number",
              required: true,
              min: 2000,
              max: 2100,
            },
            {
              name: "total_amount",
              label: "Total annual budget (PHP)",
              type: "number",
              required: true,
              min: 0,
              step: 0.01,
            },
            { name: "notes", label: "Notes", maxLength: 300 },
            publishedField,
          ]}
          columns={[
            { label: "Fiscal year", value: (row) => row.fiscal_year },
            {
              label: "Total",
              value: (row) => Number(row.total_amount),
              render: (row) => money(Number(row.total_amount)),
            },
            publishedColumn<Budget>(),
          ]}
        />
      )}

      {tab === "Allocations" && (
        <ResourceManager<Allocation>
          table="budget_allocations"
          title="Budget allocations"
          item="Allocation"
          onChange={reload}
          order={{ column: "created_at" }}
          fields={[
            {
              name: "budget_id",
              label: "Budget year",
              type: "select",
              required: true,
              options: data?.budgets.map((budget) => ({
                value: budget.id,
                label: String(budget.fiscal_year),
              })),
              help: "Add the annual budget first.",
            },
            {
              name: "category",
              label: "Category",
              required: true,
              maxLength: 120,
            },
            {
              name: "amount",
              label: "Amount (PHP)",
              type: "number",
              required: true,
              min: 0,
              step: 0.01,
            },
          ]}
          columns={[
            { label: "Category", value: (row) => row.category },
            { label: "Year", value: (row) => yearOf(row.budget_id) },
            {
              label: "Amount",
              value: (row) => Number(row.amount),
              render: (row) => money(Number(row.amount)),
            },
          ]}
        />
      )}

      {tab === "Funds and expenses" && (
        <ResourceManager<Transaction>
          table="financial_transactions"
          title="Sources of funds, expenses, and disbursements"
          item="Entry"
          publishing="flag"
          onChange={reload}
          order={{ column: "occurred_on" }}
          fields={[
            {
              name: "type",
              label: "Type",
              type: "select",
              required: true,
              options: [
                { value: "expense", label: "Expense / disbursement" },
                { value: "income", label: "Funds received" },
              ],
            },
            { name: "description", label: "Description", required: true, maxLength: 300 },
            {
              name: "amount",
              label: "Amount (PHP)",
              type: "number",
              required: true,
              min: 0.01,
              step: 0.01,
            },
            { name: "occurred_on", label: "Date", type: "date", required: true },
            { name: "source", label: "Source of funds", maxLength: 120 },
            {
              name: "allocation_id",
              label: "Charged to allocation",
              type: "select",
              options: data?.allocations.map((item) => ({
                value: item.id,
                label: allocationName(item.id),
              })),
            },
            {
              name: "project_id",
              label: "Project or program",
              type: "select",
              options: data?.projects.map((item) => ({
                value: item.id,
                label: item.name,
              })),
            },
            { name: "attachment_url", label: "Supporting document", type: "file" },
            publishedField,
          ]}
          columns={[
            { label: "Description", value: (row) => row.description },
            { label: "Date", value: (row) => formatDate(row.occurred_on) },
            {
              label: "Type",
              value: (row) => (row.type === "income" ? "Received" : "Expense"),
            },
            {
              label: "Charged to",
              value: (row) =>
                allocationName(row.allocation_id) ||
                projectName(row.project_id) ||
                row.source ||
                "—",
            },
            {
              label: "Amount",
              value: (row) => Number(row.amount),
              render: (row) => money(Number(row.amount)),
            },
            publishedColumn<Transaction>(),
          ]}
        />
      )}

      {tab === "Projects" && (
        <ResourceManager<Project>
          table="projects"
          title="Projects and programs"
          item="Project"
          publishing="flag"
          onChange={reload}
          order={{ column: "created_at" }}
          fields={[
            { name: "name", label: "Name", required: true, maxLength: 160 },
            { name: "description", label: "Description", type: "textarea" },
            {
              name: "status",
              label: "Progress",
              type: "select",
              required: true,
              options: ["planned", "ongoing", "completed", "cancelled"].map(
                (value) => ({ value, label: value }),
              ),
            },
            {
              name: "budget",
              label: "Project budget (PHP)",
              type: "number",
              min: 0,
              step: 0.01,
            },
            { name: "start_date", label: "Start date", type: "date" },
            { name: "end_date", label: "End date", type: "date" },
            publishedField,
          ]}
          columns={[
            { label: "Name", value: (row) => row.name },
            { label: "Progress", value: (row) => row.status },
            {
              label: "Budget",
              value: (row) => Number(row.budget),
              render: (row) => money(Number(row.budget)),
            },
            publishedColumn<Project>(),
          ]}
        />
      )}

      {tab === "Documents" && (
        <ResourceManager<SkDocument>
          table="documents"
          title="Financial reports and supporting documents"
          item="Document"
          publishing="flag"
          onChange={reload}
          order={{ column: "created_at" }}
          fields={[
            { name: "title", label: "Title", required: true, maxLength: 160 },
            {
              name: "category",
              label: "Category",
              type: "select",
              required: true,
              options: [
                "Budget",
                "Plan",
                "Report",
                "Resolution",
                "Record",
                "Supporting document",
              ].map((value) => ({ value, label: value })),
            },
            { name: "fiscal_year", label: "Fiscal year", type: "text", maxLength: 4 },
            { name: "description", label: "Description", type: "textarea" },
            { name: "file_url", label: "File", type: "file" },
            publishedField,
          ]}
          columns={[
            { label: "Title", value: (row) => row.title },
            { label: "Category", value: (row) => row.category },
            { label: "Year", value: (row) => row.fiscal_year ?? "—" },
            publishedColumn<SkDocument>(),
          ]}
        />
      )}
    </>
  );
}
