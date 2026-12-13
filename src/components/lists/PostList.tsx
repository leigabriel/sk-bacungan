"use client";

import { useState } from "react";
import { T } from "@/components/T";
import { PlaceholderNote } from "@/components/pages/PlaceholderNote";
import { Modal } from "@/components/ui/Modal";
import { posts, type Post } from "@/data/posts";

export function PostList() {
  const [selected, setSelected] = useState<Post | null>(null);

  return (
    <>
      <ul className="blog-list">
        {posts.map((post) => (
          <li className="blog-row clickable" key={post.title} data-reveal>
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
              <p>
                <T {...post.excerpt} />
              </p>
              <small>
                ↳ <T tl="Petsa: iaanunsyo pa" en="Date to be announced" />
                <span>SK Bacungan</span>
              </small>
            </div>
            <div className="thumb" aria-hidden="true" />
          </li>
        ))}
      </ul>

      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          <div className="thumb modal-image" aria-hidden="true" />
          {selected.body.map((paragraph) => (
            <p key={paragraph.en}>
              <T {...paragraph} />
            </p>
          ))}
          <PlaceholderNote />
        </Modal>
      )}
    </>
  );
}
