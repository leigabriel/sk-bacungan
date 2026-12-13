"use client";

import type { Announcement, Category, Official } from "@/lib/database";
import { today } from "@/lib/format";
import { unwrap, useQuery } from "@/lib/query";

/*
 * Public reads. The status filter matters: an admin browsing the site is
 * allowed by RLS to see drafts, which must not show here.
 */

export function useAnnouncements() {
  return useQuery(async (client) => {
    const [announcements, categories] = await Promise.all([
      client
        .from("announcements")
        .select("*")
        .eq("status", "published")
        .order("published_at", { ascending: false }),
      client.from("categories").select("*").eq("kind", "announcement"),
    ]);
    const names = new Map(
      unwrap<Category[]>(categories).map((item) => [item.id, item.name]),
    );
    const now = today();
    const items = unwrap<Announcement[]>(announcements).map((item) => ({
      ...item,
      category: names.get(item.category_id ?? "") ?? "",
    }));
    return {
      upcoming: items
        .filter((item) => item.event_date && item.event_date >= now)
        .sort((a, b) => a.event_date!.localeCompare(b.event_date!)),
      news: items.filter((item) => !item.event_date),
      past: items.filter((item) => item.event_date && item.event_date < now),
    };
  });
}

export function useOfficials() {
  return useQuery(async (client) =>
    unwrap<Official[]>(
      await client
        .from("sk_officials")
        .select("*")
        .eq("status", "published")
        .order("sort_order")
        .order("full_name"),
    ),
  );
}
