"use client";

import Link from "next/link";
import { T } from "@/components/T";
import { EventList } from "@/components/public/EventList";
import { SectionHead } from "@/components/sections/SectionHead";
import { Async } from "@/components/ui/States";
import { useAnnouncements } from "@/lib/public";

export function HomeEvents() {
  const { data, error, loading, reload } = useAnnouncements();
  const items = data ? [...data.upcoming, ...data.news].slice(0, 3) : [];

  return (
    <section className="home-section events" aria-labelledby="events-title">
      <SectionHead id="events-title" kicker="Upcoming" title="Events">
        <T
          tl="Mga gawain at anunsyo ng SK. Pindutin ang isa upang makita ang detalye."
          en="SK activities and announcements. Select one to see its details."
        />
      </SectionHead>
      <Async
        loading={loading}
        error={error}
        empty={!items.length}
        onRetry={reload}
        emptyText={
          <T tl="Wala pang anunsyo." en="No announcements yet." />
        }
      >
        <EventList events={items} />
      </Async>
      <Link className="section-more" href="/announcements">
        All announcements ↗
      </Link>
    </section>
  );
}
