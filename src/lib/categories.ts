"use client";

import type { Category } from "@/lib/database";
import { unwrap, useQuery } from "@/lib/query";

export function useCategories(kind: Category["kind"]) {
  const query = useQuery<Category[]>(
    async (client) =>
      unwrap(
        await client
          .from("categories")
          .select("*")
          .eq("kind", kind)
          .order("name", { ascending: true }),
      ),
    kind,
  );
  const list = query.data ?? [];
  return {
    reload: query.reload,
    options: list.map(({ id, name }) => ({ value: id, label: name })),
    nameOf: (id: string | null) =>
      list.find((category) => category.id === id)?.name ?? "",
  };
}
