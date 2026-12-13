import type { Metadata } from "next";
import { PageShell } from "@/components/pages/PageShell";
import { PlaceholderNote } from "@/components/pages/PlaceholderNote";
import { EventList } from "@/components/lists/EventList";
import { pastEvents, upcomingEvents } from "@/data/events";

export const metadata: Metadata = {
  title: "Announcement — SK Barangay Bacungan",
  description: "Announcements and events of SK Barangay Bacungan.",
};

const groups = [
  { heading: "Upcoming Events", title: "Announcements", events: upcomingEvents },
  { heading: "Past Events", title: "Archive", events: pastEvents },
];

export default function AnnouncementsPage() {
  return (
    <PageShell>
      <h1 className="sr-only">Announcements and events</h1>
      {groups.map((group, index) => (
        <section className="events" key={group.heading}>
          <header
            className={`events-head${index === 0 ? " hero-gradient" : ""}`}
            data-reveal
          >
            <p>{group.heading}</p>
            <h2>{group.title}</h2>
          </header>
          <EventList events={group.events} />
        </section>
      ))}
      <PlaceholderNote />
    </PageShell>
  );
}
