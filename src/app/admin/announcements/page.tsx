"use client";

import { Categories } from "@/components/admin/Categories";
import type { FieldDef } from "@/components/admin/Field";
import { ResourceManager, StatusPill } from "@/components/admin/ResourceManager";
import { useCategories } from "@/lib/categories";
import type { Announcement } from "@/lib/database";
import { formatDate } from "@/lib/format";
import { publishOptions } from "@/lib/options";

const isEvent = (values: Record<string, unknown>) => values.is_event === true;

export default function AdminAnnouncements() {
  const categories = useCategories("announcement");

  const fields: FieldDef[] = [
    {
      section: "Content",
      name: "title",
      label: "Title",
      required: true,
      maxLength: 160,
    },
    {
      name: "category_id",
      label: "Category",
      type: "select",
      options: categories.options,
    },
    { name: "body", label: "Details", type: "content", required: true },
    { name: "author", label: "Author or office", maxLength: 160 },
    {
      name: "contact_info",
      label: "Contact or inquiries",
      maxLength: 300,
      help: "Shown on the website. Use an office address or number meant to be public.",
    },
    {
      section: "Event details",
      name: "is_event",
      label: "This announcement is an event",
      type: "checkbox",
    },
    {
      name: "event_date",
      label: "Event date",
      type: "date",
      required: true,
      showIf: isEvent,
      clearTo: null,
    },
    {
      name: "event_start_time",
      label: "Starts at",
      type: "time",
      showIf: isEvent,
      clearTo: null,
    },
    {
      name: "event_end_time",
      label: "Ends at",
      type: "time",
      showIf: isEvent,
      clearTo: null,
    },
    { name: "venue", label: "Venue", maxLength: 160, showIf: isEvent },
    { name: "organizer", label: "Organizer", maxLength: 160, showIf: isEvent },
    {
      name: "event_status",
      label: "Event status",
      type: "select",
      required: true,
      showIf: isEvent,
      defaultValue: "scheduled",
      clearTo: "scheduled",
      options: [
        { value: "scheduled", label: "Scheduled" },
        { value: "cancelled", label: "Cancelled" },
      ],
      help: "A cancelled event is marked as cancelled and never listed as upcoming.",
    },
    {
      name: "registration_info",
      label: "Registration details",
      type: "textarea",
      maxLength: 600,
      showIf: isEvent,
      clearTo: null,
    },
    {
      name: "registration_url",
      label: "Registration link",
      type: "url",
      showIf: isEvent,
      clearTo: null,
      help: "Must start with https://",
    },
    {
      section: "Media",
      name: "image_url",
      label: "Featured image",
      type: "image",
    },
    { name: "attachment_url", label: "Attachment", type: "file" },
    {
      section: "Publishing",
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: publishOptions,
    },
    {
      name: "published_at",
      label: "Publication date",
      type: "date",
      help: "Left empty, the date of publishing is used.",
    },
    {
      name: "expires_at",
      label: "Hide from the website after",
      type: "date",
      help: "Optional. For time-sensitive notices.",
    },
  ];

  return (
    <>
      <ResourceManager<Announcement>
        table="announcements"
        title="Announcements and events"
        item="Announcement"
        publishing="status"
        order={{ column: "created_at" }}
        fields={fields}
        validate={(values) => {
          if (values.is_event === true && !String(values.event_date).trim()) {
            return "Choose the event date.";
          }
          const start = String(values.event_start_time ?? "");
          const end = String(values.event_end_time ?? "");
          if (values.is_event === true && start && end && end < start) {
            return "The event cannot end before it starts.";
          }
          const link = String(values.registration_url ?? "").trim();
          if (values.is_event === true && link && !/^https?:\/\//i.test(link)) {
            return "The registration link must start with https://";
          }
          if (values.status === "published" && !String(values.body).trim()) {
            return "Add the details before publishing.";
          }
          return null;
        }}
        columns={[
          { label: "Title", value: (row) => row.title },
          {
            label: "Category",
            value: (row) => categories.nameOf(row.category_id) || "—",
          },
          {
            label: "Type",
            value: (row) =>
              row.is_event
                ? row.event_status === "cancelled"
                  ? "Event (cancelled)"
                  : "Event"
                : "Announcement",
          },
          { label: "Event date", value: (row) => formatDate(row.event_date) },
          { label: "Published", value: (row) => formatDate(row.published_at) },
          {
            label: "Status",
            value: (row) => row.status,
            render: (row) => <StatusPill value={row.status} />,
          },
        ]}
      />
      <Categories kind="announcement" onChange={categories.reload} />
    </>
  );
}
