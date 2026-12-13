"use client";

import { Categories } from "@/components/admin/Categories";
import { ResourceManager, StatusPill } from "@/components/admin/ResourceManager";
import { useCategories } from "@/lib/categories";
import type { Announcement } from "@/lib/database";
import { formatDate } from "@/lib/format";

export default function AdminAnnouncements() {
  const categories = useCategories("announcement");

  return (
    <>
      <ResourceManager<Announcement>
        table="announcements"
        title="Announcements"
        item="Announcement"
        publishing="status"
        order={{ column: "created_at" }}
        fields={[
          { name: "title", label: "Title", required: true, maxLength: 160 },
          {
            name: "category_id",
            label: "Category",
            type: "select",
            options: categories.options,
          },
          { name: "body", label: "Details", type: "content", required: true },
          {
            name: "event_date",
            label: "Event date",
            type: "date",
            help: "Fill this in to list the announcement as an event.",
          },
          { name: "venue", label: "Venue", maxLength: 160 },
          { name: "attachment_url", label: "Attachment", type: "file" },
          {
            name: "status",
            label: "Status",
            type: "select",
            required: true,
            options: [
              { value: "draft", label: "Draft" },
              { value: "published", label: "Published" },
              { value: "archived", label: "Archived" },
            ],
          },
          {
            name: "published_at",
            label: "Publication date",
            type: "date",
            help: "Left empty, the date of publishing is used.",
          },
        ]}
        columns={[
          { label: "Title", value: (row) => row.title },
          {
            label: "Category",
            value: (row) => categories.nameOf(row.category_id) || "—",
          },
          { label: "Event", value: (row) => formatDate(row.event_date) },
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
