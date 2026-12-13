"use client";

import { T } from "@/components/T";
import { EventList } from "@/components/public/EventList";
import { Async } from "@/components/ui/States";
import { useAnnouncements } from "@/lib/public";

export function Announcements() {
  const { data, error, loading, reload } = useAnnouncements();
  const groups = [
    { heading: "Upcoming Events", title: "Events", items: data?.upcoming },
    { heading: "Latest", title: "Announcements", items: data?.news },
    { heading: "Past Events", title: "Archive", items: data?.past },
  ];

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
            <Async
              loading={loading}
              error={error}
              empty={!group.items?.length}
              onRetry={reload}
              emptyText={
                <T
                  tl="Wala pang nakatakdang gawain."
                  en="No upcoming events yet."
                />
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
