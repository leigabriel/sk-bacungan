"use client";

import { ResourceManager, StatusPill } from "@/components/admin/ResourceManager";
import type { Official } from "@/lib/database";
import { formatDate } from "@/lib/format";

export default function AdminOfficials() {
  return (
    <ResourceManager<Official>
      table="sk_officials"
      title="SK Officials"
      item="Official"
      publishing="status"
      order={{ column: "sort_order", ascending: true }}
      fields={[
        { name: "full_name", label: "Full name", required: true, maxLength: 120 },
        { name: "position", label: "Position", required: true, maxLength: 80 },
        { name: "committee", label: "Committee", maxLength: 120 },
        { name: "image_url", label: "Profile image", type: "image" },
        { name: "term_start", label: "Term starts", type: "date" },
        { name: "term_end", label: "Term ends", type: "date" },
        {
          name: "contact",
          label: "Public contact",
          maxLength: 120,
          help: "Shown on the website. Leave empty if it should stay private.",
        },
        { name: "sort_order", label: "Display order", type: "number", step: 1 },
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
      ]}
      columns={[
        { label: "Name", value: (row) => row.full_name },
        { label: "Position", value: (row) => row.position },
        {
          label: "Term",
          value: (row) =>
            `${formatDate(row.term_start)} – ${formatDate(row.term_end)}`,
        },
        {
          label: "Status",
          value: (row) => row.status,
          render: (row) => <StatusPill value={row.status} />,
        },
      ]}
    />
  );
}
