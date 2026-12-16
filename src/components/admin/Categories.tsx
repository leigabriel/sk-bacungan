"use client";

import { ResourceManager } from "@/components/admin/ResourceManager";
import type { Category } from "@/lib/database";

export function Categories({
  kind,
  onChange,
}: {
  kind: Category["kind"];
  onChange: () => void;
}) {
  return (
    <ResourceManager<Category>
      table="categories"
      title="Categories"
      item="Category"
      trash={false}
      where={["kind", kind]}
      fixed={{ kind }}
      order={{ column: "name", ascending: true }}
      onChange={onChange}
      fields={[
        { name: "name", label: "Name", required: true, maxLength: 60 },
      ]}
      columns={[{ label: "Name", value: (row) => row.name }]}
    />
  );
}
