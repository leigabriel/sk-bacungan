"use client";

import { useState } from "react";
import { T } from "@/components/T";
import { EventList, type EventItem } from "@/components/public/EventList";
import { Async } from "@/components/ui/States";
import { useAnnouncements } from "@/lib/public";

export function Announcements() {
  const { data, error, loading, reload } = useAnnouncements();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const term = search.trim().toLowerCase();
  const matches = (items: EventItem[] | undefined) =>
    items?.filter(
      (item) =>
        (!category || item.category_id === category) &&
        (!term ||
          `${item.title} ${item.body} ${item.venue ?? ""} ${item.organizer ?? ""}`
            .toLowerCase()
            .includes(term)),
    );
  const groups = [
    { heading: "Upcoming Events", title: "Events", items: matches(data?.upcoming) },
    { heading: "Latest", title: "Announcements", items: matches(data?.news) },
    { heading: "Past Events", title: "Archive", items: matches(data?.past) },
  ];
  const filtering = !!term || !!category;

  return (
    <>
      {groups.map((group, index) => {
        // The first group always shows, so it carries the page states.
        if (index > 0 && !group.items?.length) return null;
        return (
          <section className="events" key={group.title}>
            <header
              className={`events-head${index === 0 ? " hero-gradient" : ""}`}
              data-reveal
            >
              <p>{group.heading}</p>
              <h2>{group.title}</h2>
            </header>
            {index === 0 && data && (
              <div className="select-row events-filter">
                <input
                  type="search"
                  aria-label="Search announcements"
                  placeholder="Search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                {data.categories.length > 0 && (
                  <select
                    aria-label="Filter by category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                  >
                    <option value="">All categories</option>
                    {data.categories.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
            <Async
              loading={loading}
              error={error}
              empty={!group.items?.length}
              onRetry={reload}
              emptyText={
                filtering ? (
                  <T tl="Walang tumutugma." en="Nothing matches your search." />
                ) : (
                  <T
                    tl="Wala pang nakatakdang gawain."
                    en="No upcoming events yet."
                  />
                )
              }
            >
              <EventList events={group.items ?? []} />
            </Async>
          </section>
        );
      })}
    </>
  );
}
