import Link from "next/link";
import { T } from "@/components/T";
import { EventList } from "@/components/lists/EventList";
import { SectionHead } from "@/components/sections/SectionHead";
import { upcomingEvents } from "@/data/events";

export function HomeEvents() {
  return (
    <section className="home-section events" aria-labelledby="events-title">
      <SectionHead id="events-title" kicker="Upcoming" title="Events">
        <T
          tl="Halimbawang mga gawain. Pindutin ang isa upang makita ang detalye."
          en="Sample activities. Select one to see its details."
        />
      </SectionHead>
      <EventList events={upcomingEvents} />
      <Link className="section-more" href="/announcements">
        All announcements ↗
      </Link>
    </section>
  );
}
