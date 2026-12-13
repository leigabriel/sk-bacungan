import type { Allocation, Budget, Transaction } from "@/lib/database";

export const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(
  " ",
);

/** Adds money in centavos so decimals do not drift. */
export const sum = (values: number[]) =>
  values.reduce((total, value) => total + Math.round(value * 100), 0) / 100;

const yearOf = (date: string) => Number(date.slice(0, 4));
const monthOf = (date: string) => Number(date.slice(5, 7)) - 1;

/** Fiscal years that have a budget or a transaction, newest first. */
export function fiscalYears(budgets: Budget[], transactions: Transaction[]) {
  return [
    ...new Set([
      ...budgets.map((budget) => budget.fiscal_year),
      ...transactions.map((item) => yearOf(item.occurred_on)),
    ]),
  ].sort((a, b) => b - a);
}

/** Figures for one fiscal year, computed from the records given. */
export function summarize(
  year: number,
  budgets: Budget[],
  allocations: Allocation[],
  transactions: Transaction[],
) {
  const budget = budgets.find((item) => item.fiscal_year === year);
  const ownAllocations = allocations.filter(
    (item) => item.budget_id === budget?.id,
  );
  const inYear = transactions.filter(
    (item) => yearOf(item.occurred_on) === year,
  );
  const expenses = inYear.filter((item) => item.type === "expense");
  const income = inYear.filter((item) => item.type === "income");
  const total = budget ? Number(budget.total_amount) : 0;
  const spent = sum(expenses.map((item) => Number(item.amount)));
  const monthly = (items: Transaction[]) =>
    MONTHS.map((_, month) =>
      sum(
        items
          .filter((item) => monthOf(item.occurred_on) === month)
          .map((item) => Number(item.amount)),
      ),
    );

  const sources = new Map<string, number>();
  for (const item of income) {
    const name = item.source?.trim() || "Unspecified";
    sources.set(name, sum([sources.get(name) ?? 0, Number(item.amount)]));
  }

  return {
    year,
    total,
    allocated: sum(ownAllocations.map((item) => Number(item.amount))),
    received: sum(income.map((item) => Number(item.amount))),
    spent,
    remaining: sum([total, -spent]),
    utilization: total > 0 ? (spent / total) * 100 : 0,
    monthlyIncome: monthly(income),
    monthlyExpense: monthly(expenses),
    categories: ownAllocations.map((allocation) => ({
      name: allocation.category,
      allocated: Number(allocation.amount),
      spent: sum(
        expenses
          .filter((item) => item.allocation_id === allocation.id)
          .map((item) => Number(item.amount)),
      ),
    })),
    sources: [...sources].map(([name, amount]) => ({ name, amount })),
  };
}
