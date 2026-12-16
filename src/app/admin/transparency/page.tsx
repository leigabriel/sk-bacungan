"use client";

import { useState } from "react";
import type { FieldDef } from "@/components/admin/Field";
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
import { sum } from "@/lib/finance";
import { formatDate, money } from "@/lib/format";
import { documentTypes, reportingPeriods } from "@/lib/options";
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
  section: "Publishing",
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

/**
 * Allocations are compared with the approved budget, never changed. A gap is
 * flagged so the SK can correct the record or the budget.
 */
function reconcile(budget: Budget, allocations: Allocation[]) {
  const allocated = sum(
    allocations
      .filter((item) => item.budget_id === budget.id)
      .map((item) => Number(item.amount)),
  );
  const total = Number(budget.total_amount);
  const gap = sum([allocated, -total]);
  return { allocated, total, gap };
}

const isIncome = (values: Record<string, unknown>) => values.type === "income";
const isExpense = (values: Record<string, unknown>) => values.type === "expense";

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

  const mismatches =
    data?.budgets
      .map((budget) => ({ budget, ...reconcile(budget, data.allocations) }))
      .filter((item) => item.gap !== 0 && item.allocated > 0) ?? [];

  const allocationOptions = data?.allocations.map((item) => ({
    value: item.id,
    label: allocationName(item.id),
  }));

  const projectFields: FieldDef[] = [
    { section: "Project", name: "name", label: "Name", required: true, maxLength: 160 },
    { name: "description", label: "Description", type: "textarea" },
    { name: "objectives", label: "Objectives", type: "textarea" },
    {
      name: "status",
      label: "Progress",
      type: "select",
      required: true,
      defaultValue: "planned",
      options: ["planned", "ongoing", "completed", "cancelled"].map((value) => ({
        value,
        label: value,
      })),
    },
    { name: "location", label: "Location or area", maxLength: 200 },
    { name: "beneficiaries", label: "Target beneficiaries", maxLength: 300 },
    { name: "start_date", label: "Start date", type: "date" },
    { name: "end_date", label: "End date", type: "date" },
    {
      section: "Budget",
      name: "budget",
      label: "Approved project budget (PHP)",
      type: "number",
      min: 0,
      step: 0.01,
    },
    {
      name: "actual_expenditure",
      label: "Actual expenditure (PHP)",
      type: "number",
      nullable: true,
      min: 0,
      step: 0.01,
      help: "Fill in only when the figure is reliable. Left empty, nothing is shown.",
    },
    {
      name: "allocation_id",
      label: "Related budget allocation",
      type: "select",
      options: allocationOptions,
    },
    { section: "Results", name: "expected_output", label: "Expected output", type: "textarea" },
    { name: "actual_output", label: "Actual output or accomplishments", type: "textarea" },
    { section: "Media", name: "image_url", label: "Approved photo", type: "image" },
    { name: "document_url", label: "Supporting document", type: "file" },
    publishedField,
  ];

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
        <Async loading={loading} error={error} empty={!data} onRetry={reload}>
          {data && (
            <>
              <p className="state">
                These figures include unpublished records and leave out records
                in Trash. The public page counts published ones only.
              </p>
              {mismatches.map(({ budget, allocated, total, gap }) => (
                <p className="state is-error" role="status" key={budget.id}>
                  Check the {budget.fiscal_year} budget: allocations total{" "}
                  {money(allocated)} against an approved budget of {money(total)} (
                  {gap > 0
                    ? `${money(gap)} over`
                    : `${money(-gap)} not yet allocated`}
                  ). Nothing was changed.
                </p>
              ))}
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
          purgeNote="Its allocations are deleted with it."
          moneyFields={["total_amount"]}
          fields={[
            {
              section: "Budget",
              name: "fiscal_year",
              label: "Fiscal year",
              type: "number",
              required: true,
              min: 2000,
              max: 2100,
            },
            {
              name: "total_amount",
              label: "Total approved budget (PHP)",
              type: "number",
              required: true,
              min: 0,
              step: 0.01,
            },
            {
              name: "source_of_funds",
              label: "Source of funds or appropriation",
              maxLength: 300,
            },
            { name: "approval_date", label: "Approval date", type: "date" },
            {
              name: "resolution_url",
              label: "SK resolution or approval document",
              type: "file",
            },
            { name: "notes", label: "Notes or explanation", maxLength: 300 },
            publishedField,
          ]}
          columns={[
            { label: "Fiscal year", value: (row) => row.fiscal_year },
            {
              label: "Total",
              value: (row) => Number(row.total_amount),
              render: (row) => money(Number(row.total_amount)),
            },
            {
              label: "Allocations",
              value: (row) => {
                if (!data) return "";
                const { allocated, gap } = reconcile(row, data.allocations);
                if (allocated === 0) return "None yet";
                return gap === 0 ? "Match the budget" : "Check totals";
              },
              render: (row) => {
                if (!data) return "";
                const { allocated, gap } = reconcile(row, data.allocations);
                if (allocated === 0) return "None yet";
                if (gap === 0) return <span className="pill pill-published">Match the budget</span>;
                return (
                  <span className="pill pill-archived">
                    {gap > 0 ? `${money(gap)} over` : `${money(-gap)} unallocated`}
                  </span>
                );
              },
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
          moneyFields={["amount"]}
          visible={(row) =>
            !data || data.budgets.some((budget) => budget.id === row.budget_id)
          }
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
              label: "Program, project, or activity category",
              required: true,
              maxLength: 120,
            },
            {
              name: "amount",
              label: "Allocated amount (PHP)",
              type: "number",
              required: true,
              min: 0,
              step: 0.01,
            },
            {
              name: "expected_result",
              label: "Expected result or intended use",
              type: "textarea",
              maxLength: 500,
            },
            {
              name: "abyip_reference",
              label: "ABYIP entry or reference",
              maxLength: 200,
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
            { label: "ABYIP", value: (row) => row.abyip_reference || "—" },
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
          moneyFields={["amount"]}
          fields={[
            {
              section: "Entry",
              name: "type",
              label: "Type",
              type: "select",
              required: true,
              options: [
                { value: "expense", label: "Expense / disbursement" },
                { value: "income", label: "Funds received" },
              ],
            },
            {
              name: "description",
              label: "Description",
              required: true,
              maxLength: 300,
            },
            {
              name: "amount",
              label: "Amount (PHP)",
              type: "number",
              required: true,
              min: 0.01,
              step: 0.01,
            },
            { name: "occurred_on", label: "Date", type: "date", required: true },
            {
              name: "source",
              label: "Source of funds",
              maxLength: 120,
              showIf: isIncome,
            },
            {
              name: "payee",
              label: "Payee or purpose",
              maxLength: 200,
              showIf: isExpense,
              help: "Use an organization or purpose. Leave out personal details.",
            },
            {
              section: "Related records",
              name: "allocation_id",
              label: "Charged to allocation",
              type: "select",
              options: allocationOptions,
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
            {
              name: "attachment_url",
              label: "Receipt, voucher, or other attachment",
              type: "file",
              bucket: "records",
              help: "Stored privately. Only admins can open it; it is never linked on the website.",
            },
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
                row.payee ||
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
          moneyFields={["budget", "actual_expenditure"]}
          fields={projectFields}
          validate={(values) => {
            const start = String(values.start_date ?? "");
            const end = String(values.end_date ?? "");
            return start && end && end < start
              ? "The project cannot end before it starts."
              : null;
          }}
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
            {
              section: "Document",
              name: "title",
              label: "Title",
              required: true,
              maxLength: 160,
            },
            {
              name: "category",
              label: "Document type",
              type: "select",
              required: true,
              options: documentTypes.map((value) => ({ value, label: value })),
            },
            {
              name: "fiscal_year",
              label: "Fiscal year",
              maxLength: 4,
              help: "Four digits, for example 2026.",
            },
            {
              name: "reporting_period",
              label: "Reporting period",
              type: "select",
              options: reportingPeriods.map((value) => ({ value, label: value })),
              help: "For quarterly or annual reports.",
            },
            {
              name: "reference_no",
              label: "Resolution or reference number",
              maxLength: 120,
            },
            { name: "description", label: "Description", type: "textarea" },
            { name: "file_url", label: "File", type: "file" },
            publishedField,
          ]}
          validate={(values) => {
            const year = String(values.fiscal_year ?? "").trim();
            if (year && !/^(20\d\d|2100)$/.test(year)) {
              return "Enter the fiscal year as four digits, from 2000 to 2100.";
            }
            if (values.published === true && !String(values.file_url ?? "").trim()) {
              return "Upload the file before publishing the document.";
            }
            return null;
          }}
          columns={[
            { label: "Title", value: (row) => row.title },
            { label: "Type", value: (row) => row.category },
            { label: "Year", value: (row) => row.fiscal_year ?? "—" },
            { label: "Period", value: (row) => row.reporting_period ?? "—" },
            publishedColumn<SkDocument>(),
          ]}
        />
      )}
    </>
  );
}
