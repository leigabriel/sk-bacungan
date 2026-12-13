"use client";

import { useState } from "react";
import { T } from "@/components/T";
import { PlaceholderNote } from "@/components/pages/PlaceholderNote";
import { Modal } from "@/components/ui/Modal";
import type { YouthEvent } from "@/data/events";

const venue = { tl: "Lugar: iaanunsyo pa", en: "Venue to be announced" };

export function EventList({ events }: { events: YouthEvent[] }) {
  const [selected, setSelected] = useState<YouthEvent | null>(null);

  return (
    <>
      <ul className="events-list">
        {events.map((event) => (
          <li className="event-row clickable" key={event.name} data-reveal>
            <div className="thumb" aria-hidden="true" />
            <p className="event-date">
              TBA<span>Date</span>
            </p>
            <div className="event-title">
              <h3>
                <button
                  type="button"
                  className="row-trigger"
                  aria-haspopup="dialog"
                  onClick={() => setSelected(event)}
                >
                  {event.name}
                </button>
              </h3>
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

      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <div className="thumb modal-image" aria-hidden="true" />
          <p>
            <T {...selected.body} />
          </p>
          <dl className="modal-facts">
            <dt>Date</dt>
            <dd>
              <T tl="Iaanunsyo pa" en="To be announced" />
            </dd>
            <dt>Venue</dt>
            <dd>
              <T tl="Iaanunsyo pa" en="To be announced" />
            </dd>
          </dl>
          <PlaceholderNote />
        </Modal>
      )}
    </>
  );
}
