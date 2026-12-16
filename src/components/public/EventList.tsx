"use client";

import { useState } from "react";
import { T } from "@/components/T";
import { Markup } from "@/components/ui/Markup";
import { Modal } from "@/components/ui/Modal";
import type { Announcement } from "@/lib/database";
import { formatDate, formatTime, safeUrl } from "@/lib/format";
import { preview, thumbStyle } from "@/lib/thumb";

export type EventItem = Announcement & { category: string };

const isImage = (url: string | null) =>
  /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(url ?? "");

/** The picture for an item: its featured image, else an image attachment. */
const pictureOf = (event: Announcement) =>
  event.image_url ?? (isImage(event.attachment_url) ? event.attachment_url : null);

const isCancelled = (event: Announcement) =>
  event.is_event && event.event_status === "cancelled";

function schedule(event: Announcement) {
  const start = formatTime(event.event_start_time);
  const end = formatTime(event.event_end_time);
  const time = start && end ? `${start} – ${end}` : start || end;
  return `${formatDate(event.event_date ?? event.published_at)}${time ? `, ${time}` : ""}`;
}

export function EventList({ events }: { events: EventItem[] }) {
  const [selected, setSelected] = useState<EventItem | null>(null);

  return (
    <>
      <ul className="events-list">
        {events.map((event) => {
          const date = event.event_date ?? event.published_at;
          const cancelled = isCancelled(event);
          return (
            <li className="event-row clickable" key={event.id}>
              <div
                className="thumb"
                aria-hidden="true"
                style={thumbStyle(pictureOf(event))}
              />
              <p className="event-date">
                {formatDate(date)}
                <span>
                  {cancelled ? "Cancelled" : event.event_date ? "Event" : "Posted"}
                </span>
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
                {(event.category || cancelled) && (
                  <ul>
                    {cancelled && <li>Cancelled</li>}
                    {event.category && <li>{event.category}</li>}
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
          {pictureOf(selected) && (
            <div
              className="thumb modal-image"
              role="img"
              aria-label={selected.title}
              style={thumbStyle(pictureOf(selected))}
            />
          )}
          {isCancelled(selected) && (
            <p className="modal-note">
              <T tl="Kinansela ang gawaing ito." en="This event has been cancelled." />
            </p>
          )}
          <Markup text={selected.body} />
          <dl className="modal-facts">
            <dt>Date</dt>
            <dd>{schedule(selected)}</dd>
            {selected.venue && (
              <>
                <dt>Venue</dt>
                <dd>{selected.venue}</dd>
              </>
            )}
            {selected.organizer && (
              <>
                <dt>Organizer</dt>
                <dd>{selected.organizer}</dd>
              </>
            )}
            {selected.author && (
              <>
                <dt>Posted by</dt>
                <dd>{selected.author}</dd>
              </>
            )}
            {selected.contact_info && (
              <>
                <dt>Contact</dt>
                <dd>{selected.contact_info}</dd>
              </>
            )}
            {selected.registration_info && (
              <>
                <dt>Registration</dt>
                <dd>{selected.registration_info}</dd>
              </>
            )}
          </dl>
          {safeUrl(selected.registration_url) && !isCancelled(selected) && (
            <p>
              <a
                className="text-button"
                href={safeUrl(selected.registration_url)!}
                target="_blank"
                rel="noreferrer"
              >
                <T tl="Magrehistro" en="Register" /> ↗
              </a>
            </p>
          )}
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
