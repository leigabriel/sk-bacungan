import type { Metadata } from "next";
import { PageShell } from "@/components/pages/PageShell";
import { PlaceholderNote } from "@/components/pages/PlaceholderNote";
import { PostList } from "@/components/lists/PostList";
import { posts } from "@/data/posts";

export const metadata: Metadata = {
  title: "Blogs — SK Barangay Bacungan",
  description: "Stories from the youth of Barangay Bacungan.",
};

export default function BlogsPage() {
  return (
    <PageShell>
      <header className="blog-head hero-gradient" data-intro>
        <p aria-hidden="true">({posts.length})</p>
        <h1>Blogs</h1>
      </header>

      <PostList />
      <PlaceholderNote />
    </PageShell>
  );
}
