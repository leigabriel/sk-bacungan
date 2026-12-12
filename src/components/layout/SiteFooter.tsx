import Link from "next/link";

const footerNavigation = [
  {
    title: "Pages",
    links: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
    ],
  },
  {
    title: "Discover",
    links: [
      { label: "Youth Programs", href: "/#programs" },
      { label: "The SK Council", href: "/#council" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <nav className="site-footer-directory" aria-label="Footer">
        {footerNavigation.map((group) => (
          <div className="site-footer-column" key={group.title}>
            <p className="site-footer-column-title">{group.title}</p>
            <ul>
              {group.links.map((item) => (
                <li key={item.label}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="site-footer-column">
          <p className="site-footer-column-title">Location</p>
          <address className="not-italic">
            Barangay Bacungan
            <br />
            Naujan, Oriental Mindoro
          </address>
        </div>
      </nav>

      <div className="site-footer-mark">
        <div className="site-footer-wordmark" aria-hidden="true">
          <span className="site-footer-glow site-footer-glow-warm">
            SK Bacungan
          </span>
          <span className="site-footer-glow">SK Bacungan</span>
          <p className="site-footer-word">SK Bacungan</p>
        </div>
      </div>

      <div className="site-footer-meta">
        <p>Copyright © 2026 SK Barangay Bacungan</p>
        <p>All rights reserved.</p>
      </div>
    </footer>
  );
}
