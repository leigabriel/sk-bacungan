"use client";

import { Categories } from "@/components/admin/Categories";
import { ResourceManager, StatusPill } from "@/components/admin/ResourceManager";
import { useCategories } from "@/lib/categories";
import type { Blog } from "@/lib/database";
import { formatDate } from "@/lib/format";

export default function AdminBlogs() {
  const categories = useCategories("blog");

  return (
    <>
      <ResourceManager<Blog>
        table="blogs"
        title="Blogs and Articles"
        item="Article"
        publishing="status"
        order={{ column: "created_at" }}
        fields={[
          { name: "title", label: "Title", required: true, maxLength: 160 },
          { name: "excerpt", label: "Summary", type: "textarea", maxLength: 300 },
          { name: "body", label: "Content", type: "content", required: true },
          { name: "image_url", label: "Featured image", type: "image" },
          {
            name: "category_id",
            label: "Category",
            type: "select",
            options: categories.options,
          },
          {
            name: "tags",
            label: "Tags",
            type: "tags",
            help: "Separate tags with commas.",
          },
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
          { label: "Published", value: (row) => formatDate(row.published_at) },
          {
            label: "Status",
            value: (row) => row.status,
            render: (row) => <StatusPill value={row.status} />,
          },
        ]}
      />
      <Categories kind="blog" onChange={categories.reload} />
    </>
  );
}
