"use client";

import { Categories } from "@/components/admin/Categories";
import type { FieldDef } from "@/components/admin/Field";
import { ResourceManager, StatusPill } from "@/components/admin/ResourceManager";
import { useCategories } from "@/lib/categories";
import type { Blog } from "@/lib/database";
import { formatDate } from "@/lib/format";
import { publishOptions } from "@/lib/options";
import { unwrap, useQuery } from "@/lib/query";

export default function AdminBlogs() {
  const categories = useCategories("blog");
  // Only records that are active can be linked from an article.
  const related = useQuery(async (client) => {
    const [projects, announcements] = await Promise.all([
      client.from("projects").select("id,name").is("deleted_at", null).order("name"),
      client
        .from("announcements")
        .select("id,title")
        .is("deleted_at", null)
        .order("created_at", { ascending: false }),
    ]);
    return {
      projects: unwrap<{ id: string; name: string }[]>(projects),
      announcements: unwrap<{ id: string; title: string }[]>(announcements),
    };
  }, "blog-related");

  const fields: FieldDef[] = [
    {
      section: "Content",
      name: "title",
      label: "Title",
      required: true,
      maxLength: 160,
    },
    {
      name: "slug",
      label: "Web address",
      maxLength: 80,
      help: "Lower-case words joined by hyphens. Left empty, it is made from the title.",
    },
    { name: "excerpt", label: "Summary", type: "textarea", maxLength: 300 },
    { name: "body", label: "Content", type: "content", required: true },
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
    { section: "Author", name: "author_name", label: "Author name", maxLength: 160 },
    { name: "author_role", label: "Author role or position", maxLength: 160 },
    { section: "Featured image", name: "image_url", label: "Image", type: "image" },
    {
      name: "image_alt",
      label: "Image description (alt text)",
      maxLength: 300,
      help: "Describes the picture for screen readers. Required to publish with an image.",
    },
    { name: "image_caption", label: "Image caption", maxLength: 300 },
    { name: "image_credit", label: "Image credit or source", maxLength: 200 },
    {
      section: "Search and links",
      name: "seo_description",
      label: "Search description",
      type: "textarea",
      maxLength: 300,
      help: "A short summary for search results and shared links.",
    },
    { name: "featured", label: "Featured article", type: "checkbox" },
    {
      name: "related_project_id",
      label: "Related project",
      type: "select",
      options: related.data?.projects.map((item) => ({
        value: item.id,
        label: item.name,
      })),
    },
    {
      name: "related_announcement_id",
      label: "Related announcement or event",
      type: "select",
      options: related.data?.announcements.map((item) => ({
        value: item.id,
        label: item.title,
      })),
    },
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
  ];

  return (
    <>
      <ResourceManager<Blog>
        table="blogs"
        title="Blogs and Articles"
        item="Article"
        publishing="status"
        order={{ column: "created_at" }}
        fields={fields}
        validate={(values) => {
          const slug = String(values.slug ?? "").trim();
          if (slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/i.test(slug)) {
            return "The web address can use letters, numbers, and single hyphens only.";
          }
          if (values.status === "published") {
            if (!String(values.body).trim()) {
              return "Add the article content before publishing.";
            }
            if (!values.category_id) return "Choose a category before publishing.";
            if (values.image_url && !String(values.image_alt).trim()) {
              return "Describe the featured image before publishing.";
            }
          }
          return null;
        }}
        columns={[
          { label: "Title", value: (row) => row.title },
          {
            label: "Category",
            value: (row) => categories.nameOf(row.category_id) || "—",
          },
          { label: "Author", value: (row) => row.author_name || "—" },
          { label: "Published", value: (row) => formatDate(row.published_at) },
          {
            label: "Status",
            value: (row) => (row.featured ? `${row.status} · featured` : row.status),
            render: (row) => (
              <>
                <StatusPill value={row.status} />
                {row.featured && " ★"}
              </>
            ),
          },
        ]}
      />
      <Categories kind="blog" onChange={categories.reload} />
    </>
  );
}
