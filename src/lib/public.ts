"use client";

import type { Announcement, Category, Official } from "@/lib/database";
import { today } from "@/lib/format";
import { roleRank } from "@/lib/options";
import { unwrap, useQuery } from "@/lib/query";

/*
 * Public reads. The filters matter: an admin browsing the site is allowed by
 * RLS to see drafts and records in Trash, which must not show here.
 */

export type EventItem = Announcement & { category: string };

export function useAnnouncements() {
  return useQuery(async (client) => {
    const [announcements, categories] = await Promise.all([
      client
        .from("announcements")
        .select("*")
        .eq("status", "published")
        .is("deleted_at", null)
        .order("published_at", { ascending: false }),
      client.from("categories").select("*").eq("kind", "announcement"),
    ]);
    const list = unwrap<Category[]>(categories);
    const names = new Map(list.map((item) => [item.id, item.name]));
    const now = today();
    const items: EventItem[] = unwrap<Announcement[]>(announcements)
      // A notice with an expiry date leaves the site after that day.
      .filter((item) => !item.expires_at || item.expires_at >= now)
      .map((item) => ({
        ...item,
        category: names.get(item.category_id ?? "") ?? "",
      }));

    // Only a record marked as an event and given a date is an event.
    const dated = items.filter(
      (item): item is EventItem & { event_date: string } =>
        item.is_event && !!item.event_date,
    );
    return {
      // Soonest first. A cancelled event is never upcoming.
      upcoming: dated
        .filter((item) => item.event_status !== "cancelled" && item.event_date >= now)
        .sort((a, b) => a.event_date.localeCompare(b.event_date)),
      // Newest first (the query already orders by publication date).
      news: items.filter((item) => !(item.is_event && item.event_date)),
      // Most recent first. Cancelled events are kept here, marked as cancelled.
      past: dated
        .filter((item) => item.event_status === "cancelled" || item.event_date < now)
        .sort((a, b) => b.event_date.localeCompare(a.event_date)),
      categories: list
        .filter((item) => items.some((entry) => entry.category_id === item.id))
        .sort((a, b) => a.name.localeCompare(b.name)),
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
        .is("deleted_at", null)
        .order("sort_order")
        .order("full_name"),
    )
      // Chairperson, members, Secretary, Treasurer; then the display order.
      .sort(
        (a, b) =>
          (roleRank[a.role ?? "member"] ?? 1) - (roleRank[b.role ?? "member"] ?? 1) ||
          a.sort_order - b.sort_order ||
          a.full_name.localeCompare(b.full_name),
      ),
  );
}
