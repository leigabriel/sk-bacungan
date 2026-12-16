import type {
  Allocation,
  Budget,
  Project,
  SkDocument,
  Transaction,
} from "@/lib/database";
import { unwrap } from "@/lib/query";
import type { db } from "@/lib/supabase/client";

/** Everything the finance views need. RLS decides which rows come back. */
export async function loadFinances(client: ReturnType<typeof db>) {
  const [budgets, allocations, transactions, projects, documents] =
    await Promise.all([
      client
        .from("budgets")
        .select("*")
        .is("deleted_at", null)
        .order("fiscal_year", { ascending: false }),
      client
        .from("budget_allocations")
        .select("*")
        .is("deleted_at", null)
        .order("category"),
      client
        .from("financial_transactions")
        .select("*")
        .is("deleted_at", null)
        .order("occurred_on", { ascending: false }),
      client
        .from("projects")
        .select("*")
        .is("deleted_at", null)
        .order("created_at", { ascending: false }),
      client
        .from("documents")
        .select("*")
        .is("deleted_at", null)
        .order("created_at", { ascending: false }),
    ]);
  const activeBudgets = unwrap<Budget[]>(budgets);
  const budgetIds = new Set(activeBudgets.map((item) => item.id));
  // Records in Trash never count, and neither do allocations of a trashed budget.
  return {
    budgets: activeBudgets,
    allocations: unwrap<Allocation[]>(allocations).filter((item) =>
      budgetIds.has(item.budget_id),
    ),
    transactions: unwrap<Transaction[]>(transactions),
    projects: unwrap<Project[]>(projects),
    documents: unwrap<SkDocument[]>(documents),
  };
}

export type Finances = Awaited<ReturnType<typeof loadFinances>>;
