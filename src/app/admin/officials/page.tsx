"use client";

import { ResourceManager, StatusPill } from "@/components/admin/ResourceManager";
import type { Official } from "@/lib/database";
import { formatDate } from "@/lib/format";
import { officialRoles, publishOptions } from "@/lib/options";

const roleName = (role: string | null) =>
  officialRoles.find((item) => item.value === role)?.label ?? "—";

export default function AdminOfficials() {
  return (
    <ResourceManager<Official>
      table="sk_officials"
      title="SK Officials"
      item="Official"
      publishing="status"
      order={{ column: "sort_order", ascending: true }}
      fields={[
        {
          section: "Position",
          name: "role",
          label: "Role",
          type: "select",
          required: true,
          options: officialRoles,
          help: "The Secretary and Treasurer are appointed, not elected members. Seven members and one each of the other roles can be published at a time.",
        },
        {
          name: "position",
          label: "Title shown on the website",
          maxLength: 80,
          help: "Left empty, the role name is used. For example: SK Kagawad.",
        },
        { name: "full_name", label: "Full name", required: true, maxLength: 120 },
        { name: "committee", label: "Committee", maxLength: 120 },
        { name: "image_url", label: "Profile image", type: "image" },
        { section: "Term", name: "term_start", label: "Term starts", type: "date" },
        { name: "term_end", label: "Term ends", type: "date" },
        {
          section: "About",
          name: "bio",
          label: "Short biography",
          type: "textarea",
          maxLength: 2000,
        },
        {
          name: "responsibilities",
          label: "Responsibilities",
          type: "textarea",
          maxLength: 2000,
        },
        {
          section: "Public contact",
          name: "contact",
          label: "Public office contact",
          maxLength: 120,
          help: "Shown on the website. Use office details only, never a private number or a home address.",
        },
        {
          name: "public_email",
          label: "Public email",
          type: "email",
          help: "Shown on the website. Leave empty if it should stay private.",
        },
        {
          name: "profile_url",
          label: "Official profile or page",
          type: "url",
          help: "Must start with https://",
        },
        {
          section: "Publishing",
          name: "sort_order",
          label: "Display order",
          type: "number",
          step: 1,
          help: "Officials are listed by role first, then by this number.",
        },
        {
          name: "status",
          label: "Status",
          type: "select",
          required: true,
          defaultValue: "draft",
          options: publishOptions,
          help: "Archive an official whose term has ended. Archived officials are not shown as current.",
        },
      ]}
      validate={(values) => {
        const start = String(values.term_start ?? "");
        const end = String(values.term_end ?? "");
        if (start && end && end < start) return "The term cannot end before it starts.";
        const link = String(values.profile_url ?? "").trim();
        if (link && !/^https:\/\//i.test(link)) {
          return "The profile link must start with https://";
        }
        return null;
      }}
      columns={[
        { label: "Name", value: (row) => row.full_name },
        { label: "Role", value: (row) => roleName(row.role) },
        { label: "Title", value: (row) => row.position },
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
