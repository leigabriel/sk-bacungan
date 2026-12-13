"use client";

import { useState } from "react";
import { T } from "@/components/T";
import { Markup } from "@/components/ui/Markup";
import { Modal } from "@/components/ui/Modal";
import { Async } from "@/components/ui/States";
import type { Blog, Category } from "@/lib/database";
import { formatDate } from "@/lib/format";
import { unwrap, useQuery } from "@/lib/query";
import { preview, thumbStyle } from "@/lib/thumb";

export function Blogs() {
  const [selected, setSelected] = useState<Blog | null>(null);
  const { data, error, loading, reload } = useQuery(async (client) => {
    const [blogs, categories] = await Promise.all([
      client
        .from("blogs")
        .select("*")
        .eq("status", "published")
        .order("published_at", { ascending: false }),
      client.from("categories").select("*").eq("kind", "blog"),
    ]);
    return {
      posts: unwrap<Blog[]>(blogs),
      names: new Map(
        unwrap<Category[]>(categories).map((item) => [item.id, item.name]),
      ),
    };
  });
  const category = (post: Blog) =>
    data?.names.get(post.category_id ?? "") || "SK Bacungan";

  return (
    <>
      <header className="blog-head hero-gradient" data-intro>
        <p aria-hidden="true">({data?.posts.length ?? 0})</p>
        <h1>Blogs</h1>
      </header>

      <Async
        loading={loading}
        error={error}
        empty={!data?.posts.length}
        onRetry={reload}
        emptyText={
          <T
            tl="Wala pang nailathalang artikulo."
            en="No articles have been published yet."
          />
        }
      >
        <ul className="blog-list">
          {data?.posts.map((post) => (
            <li className="blog-row clickable" key={post.id}>
              <h2>
                <button
                  type="button"
                  className="row-trigger"
                  aria-haspopup="dialog"
                  onClick={() => setSelected(post)}
                >
                  {post.title}
                </button>
              </h2>
              <div className="blog-excerpt">
                <p>{post.excerpt || preview(post.body)}</p>
                <small>
                  ↳ {formatDate(post.published_at)}
                  <span>{category(post)}</span>
                </small>
              </div>
              <div
                className="thumb"
                aria-hidden="true"
                style={thumbStyle(post.image_url)}
              />
            </li>
          ))}
        </ul>
      </Async>

      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          <div
            className="thumb modal-image"
            aria-hidden="true"
            style={thumbStyle(selected.image_url)}
          />
          <p className="modal-note">
            {formatDate(selected.published_at)} · {category(selected)}
            {selected.tags.length > 0 && ` · ${selected.tags.join(", ")}`}
          </p>
          <Markup text={selected.body} />
        </Modal>
      )}
    </>
  );
}
