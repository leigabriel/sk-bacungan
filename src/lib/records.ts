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
      client.from("budgets").select("*").order("fiscal_year", { ascending: false }),
      client.from("budget_allocations").select("*").order("category"),
      client
        .from("financial_transactions")
        .select("*")
        .order("occurred_on", { ascending: false }),
      client.from("projects").select("*").order("created_at", { ascending: false }),
      client.from("documents").select("*").order("created_at", { ascending: false }),
    ]);
  return {
    budgets: unwrap<Budget[]>(budgets),
    allocations: unwrap<Allocation[]>(allocations),
    transactions: unwrap<Transaction[]>(transactions),
    projects: unwrap<Project[]>(projects),
    documents: unwrap<SkDocument[]>(documents),
  };
}

export type Finances = Awaited<ReturnType<typeof loadFinances>>;
