"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { T } from "@/components/T";
import { Markup, readingMinutes } from "@/components/ui/Markup";
import { Modal } from "@/components/ui/Modal";
import { Async } from "@/components/ui/States";
import type { Announcement, Blog, Category, Project } from "@/lib/database";
import { formatDate } from "@/lib/format";
import { unwrap, useQuery } from "@/lib/query";
import { preview, thumbStyle } from "@/lib/thumb";

export function Blogs() {
  const [selected, setSelected] = useState<Blog | null>(null);
  const [copied, setCopied] = useState(false);
  const linked = useRef(false);

  const { data, error, loading, reload } = useQuery(async (client) => {
    const [blogs, categories] = await Promise.all([
      client
        .from("blogs")
        .select("*")
        .eq("status", "published")
        .is("deleted_at", null)
        .order("published_at", { ascending: false }),
      client.from("categories").select("*").eq("kind", "blog"),
    ]);
    const posts = unwrap<Blog[]>(blogs)
      // Featured articles first; the date order inside each group is kept.
      .sort((a, b) => Number(b.featured) - Number(a.featured));

    // Related records are read through the same public rules, so an
    // unpublished or trashed project or announcement never shows up here.
    const projectIds = posts.flatMap((post) => post.related_project_id ?? []);
    const announcementIds = posts.flatMap(
      (post) => post.related_announcement_id ?? [],
    );
    const [projects, announcements] = await Promise.all([
      projectIds.length
        ? client.from("projects").select("id,name").in("id", projectIds)
        : null,
      announcementIds.length
        ? client.from("announcements").select("id,title").in("id", announcementIds)
        : null,
    ]);
    return {
      posts,
      names: new Map(
        unwrap<Category[]>(categories).map((item) => [item.id, item.name]),
      ),
      projects: new Map(
        (projects ? unwrap<Pick<Project, "id" | "name">[]>(projects) : []).map(
          (item) => [item.id, item.name],
        ),
      ),
      announcements: new Map(
        (announcements
          ? unwrap<Pick<Announcement, "id" | "title">[]>(announcements)
          : []
        ).map((item) => [item.id, item.title]),
      ),
    };
  });

  const category = (post: Blog) =>
    data?.names.get(post.category_id ?? "") || "SK Bacungan";

  const open = (post: Blog) => {
    setSelected(post);
    setCopied(false);
    if (post.slug) {
      window.history.replaceState(null, "", `?post=${encodeURIComponent(post.slug)}`);
    }
  };
  const close = () => {
    setSelected(null);
    window.history.replaceState(null, "", window.location.pathname);
  };

  // A shared link (?post=slug) opens its article once the list has loaded.
  useEffect(() => {
    if (!data || linked.current) return;
    linked.current = true;
    const slug = new URLSearchParams(window.location.search).get("post");
    const found = slug ? data.posts.find((post) => post.slug === slug) : null;
    if (!found) return;
    const timer = setTimeout(() => setSelected(found));
    return () => clearTimeout(timer);
  }, [data]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const relatedProject = selected?.related_project_id
    ? data?.projects.get(selected.related_project_id)
    : null;
  const relatedAnnouncement = selected?.related_announcement_id
    ? data?.announcements.get(selected.related_announcement_id)
    : null;

  return (
    <>
      <header className="blog-head hero-gradient">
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
                  onClick={() => open(post)}
                >
                  {post.title}
                </button>
              </h2>
              <div className="blog-excerpt">
                <p>{post.excerpt || preview(post.body)}</p>
                <small>
                  ↳ {formatDate(post.published_at)}
                  <span>
                    {post.featured ? "Featured · " : ""}
                    {category(post)}
                  </span>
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
        <Modal title={selected.title} onClose={close}>
          {selected.image_url && (
            <figure className="markup-figure">
              <div
                className="thumb modal-image"
                role="img"
                aria-label={selected.image_alt || selected.title}
                style={thumbStyle(selected.image_url)}
              />
              {(selected.image_caption || selected.image_credit) && (
                <figcaption>
                  {selected.image_caption}
                  {selected.image_credit && (
                    <small>Credit: {selected.image_credit}</small>
                  )}
                </figcaption>
              )}
            </figure>
          )}
          <p className="modal-note">
            {formatDate(selected.published_at)} · {category(selected)}
            {selected.author_name &&
              ` · ${selected.author_name}${selected.author_role ? `, ${selected.author_role}` : ""}`}
            {` · ${readingMinutes(selected.body)} min read`}
            {selected.tags.length > 0 && ` · ${selected.tags.join(", ")}`}
          </p>
          <Markup text={selected.body} />
          {(relatedProject || relatedAnnouncement) && (
            <p className="modal-note">
              <T tl="Kaugnay: " en="Related: " />
              {relatedProject && (
                <Link href="/transparency">{relatedProject}</Link>
              )}
              {relatedProject && relatedAnnouncement && " · "}
              {relatedAnnouncement && (
                <Link href="/announcements">{relatedAnnouncement}</Link>
              )}
            </p>
          )}
          {selected.slug && (
            <p>
              <button type="button" className="text-button" onClick={copy}>
                {copied ? (
                  <T tl="Nakopya ang link" en="Link copied" />
                ) : (
                  <T tl="Kopyahin ang link" en="Copy link" />
                )}
              </button>
            </p>
          )}
        </Modal>
      )}
    </>
  );
}
