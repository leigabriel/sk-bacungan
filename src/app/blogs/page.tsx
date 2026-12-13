import type { Metadata } from "next";
import { PageShell } from "@/components/pages/PageShell";
import { PlaceholderNote } from "@/components/pages/PlaceholderNote";
import { T } from "@/components/T";

export const metadata: Metadata = {
  title: "Blogs — SK Barangay Bacungan",
  description: "Stories from the youth of Barangay Bacungan.",
};

const posts = [
  {
    title: "Why Your Voice Matters",
    excerpt: {
      tl: "Halimbawa: kung paano makalalahok ang bawat kabataan sa mga desisyon ng barangay.",
      en: "Sample: how every young person can take part in barangay decisions.",
    },
  },
  {
    title: "Getting Ready for Typhoon Season",
    excerpt: {
      tl: "Halimbawa: mga simpleng paraan upang makatulong ang kabataan sa paghahanda sa sakuna.",
      en: "Sample: simple ways the youth can help prepare for disasters.",
    },
  },
  {
    title: "Learning Beyond the Classroom",
    excerpt: {
      tl: "Halimbawa: mga kasanayang maaaring matutunan sa pagboboluntaryo sa komunidad.",
      en: "Sample: skills you can learn by volunteering in the community.",
    },
  },
];

export default function BlogsPage() {
  return (
    <PageShell>
      <header className="blog-head" data-intro>
        <p aria-hidden="true">({posts.length})</p>
        <h1>Blogs</h1>
      </header>

      <ul className="blog-list">
        {posts.map((post) => (
          <li className="blog-row" key={post.title} data-reveal>
            <h2>{post.title}</h2>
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
      <PlaceholderNote />
    </PageShell>
  );
}
