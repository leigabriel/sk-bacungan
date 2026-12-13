import type { Metadata } from "next";
import { PageShell } from "@/components/pages/PageShell";
import { PlaceholderNote } from "@/components/pages/PlaceholderNote";
import { T } from "@/components/T";

export const metadata: Metadata = {
  title: "Announcement — SK Barangay Bacungan",
  description: "Announcements and events of SK Barangay Bacungan.",
};

const venue = { tl: "Lugar: iaanunsyo pa", en: "Venue to be announced" };

const groups = [
  {
    heading: "Upcoming Events",
    title: "Announcements",
    events: [
      {
        name: "Katipunan ng Kabataan Assembly",
        body: {
          tl: "Halimbawa: pagtitipon ng kabataan upang talakayin ang mga plano at marinig ang mga mungkahi.",
          en: "Sample: a youth gathering to discuss plans and hear suggestions.",
        },
        tags: [{ tl: "Pagpupulong", en: "Assembly" }],
      },
      {
        name: "Barangay Youth Sports Fest",
        body: {
          tl: "Halimbawa: mga palarong pampalakasan para sa kabataan ng Bacungan.",
          en: "Sample: sports games for the youth of Bacungan.",
        },
        tags: [
          { tl: "Isports", en: "Sports" },
          { tl: "Kalusugan", en: "Health" },
        ],
      },
      {
        name: "Community Clean-up Drive",
        body: {
          tl: "Halimbawa: sama-samang paglilinis ng mga daan at pampublikong lugar.",
          en: "Sample: cleaning the roads and public places together.",
        },
        tags: [{ tl: "Kalikasan", en: "Environment" }],
      },
    ],
  },
  {
    heading: "Past Events",
    title: "Archive",
    events: [
      {
        name: "Youth Leadership Seminar",
        body: {
          tl: "Halimbawa: pagsasanay sa pamumuno para sa mga kabataang boluntaryo.",
          en: "Sample: leadership training for youth volunteers.",
        },
        tags: [{ tl: "Pagsasanay", en: "Training" }],
      },
    ],
  },
];

export default function AnnouncementsPage() {
  return (
    <PageShell>
      <h1 className="sr-only">Announcements and events</h1>
      {groups.map((group) => (
        <section className="events" key={group.heading}>
          <header className="events-head" data-reveal>
            <p>{group.heading}</p>
            <h2>{group.title}</h2>
          </header>

          <ul className="events-list">
            {group.events.map((event) => (
              <li className="event-row" key={event.name} data-reveal>
                <div className="thumb" aria-hidden="true" />
                <p className="event-date">
                  TBA<span>Date</span>
                </p>
                <div className="event-title">
                  <h3>{event.name}</h3>
                  <ul>
                    {event.tags.map((tag) => (
                      <li key={tag.en}>
                        <T {...tag} />
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="event-body">
                  <p>
                    <T {...event.body} />
                  </p>
                  <small>
                    <T {...venue} />
                  </small>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <PlaceholderNote />
    </PageShell>
  );
}
