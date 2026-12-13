"use client";

import { useState } from "react";
import { T } from "@/components/T";
import { Markup } from "@/components/ui/Markup";
import { Modal } from "@/components/ui/Modal";
import type { Announcement } from "@/lib/database";
import { formatDate, safeUrl } from "@/lib/format";
import { preview, thumbStyle } from "@/lib/thumb";

export type EventItem = Announcement & { category: string };

const isImage = (url: string | null) =>
  /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(url ?? "");

export function EventList({ events }: { events: EventItem[] }) {
  const [selected, setSelected] = useState<EventItem | null>(null);

  return (
    <>
      <ul className="events-list">
        {events.map((event) => {
          const date = event.event_date ?? event.published_at;
          return (
            <li className="event-row clickable" key={event.id}>
              <div
                className="thumb"
                aria-hidden="true"
                style={thumbStyle(
                  isImage(event.attachment_url) ? event.attachment_url : null,
                )}
              />
              <p className="event-date">
                {formatDate(date)}
                <span>{event.event_date ? "Event" : "Posted"}</span>
              </p>
              <div className="event-title">
                <h3>
                  <button
                    type="button"
                    className="row-trigger"
                    aria-haspopup="dialog"
                    onClick={() => setSelected(event)}
                  >
                    {event.title}
                  </button>
                </h3>
                {event.category && (
                  <ul>
                    <li>{event.category}</li>
                  </ul>
                )}
              </div>
              <div className="event-body">
                <p>{preview(event.body)}</p>
                {event.venue && <small>{event.venue}</small>}
              </div>
            </li>
          );
        })}
      </ul>

      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          {isImage(selected.attachment_url) && (
            <div
              className="thumb modal-image"
              aria-hidden="true"
              style={thumbStyle(selected.attachment_url)}
            />
          )}
          <Markup text={selected.body} />
          <dl className="modal-facts">
            <dt>Date</dt>
            <dd>{formatDate(selected.event_date ?? selected.published_at)}</dd>
            <dt>Venue</dt>
            <dd>{selected.venue || "—"}</dd>
          </dl>
          {safeUrl(selected.attachment_url) && (
            <p>
              <a
                className="text-button"
                href={safeUrl(selected.attachment_url)!}
                target="_blank"
                rel="noreferrer"
              >
                <T tl="Buksan ang kalakip" en="Open attachment" /> ↗
              </a>
            </p>
          )}
        </Modal>
      )}
    </>
  );
}
