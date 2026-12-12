import Link from "next/link";
import { T } from "@/components/T";
import { navigation } from "@/data/navigation";

const footerNavigation = [
  { tl: "Mga Pahina", en: "Pages", links: navigation.slice(0, 3) },
  { tl: "Iba Pa", en: "More", links: navigation.slice(3) },
];

const wordmarkLayers = [
  "site-footer-glow site-footer-glow-warm",
  "site-footer-glow",
  "site-footer-word",
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <nav className="site-footer-directory" aria-label="Footer">
        {footerNavigation.map((group) => (
          <div className="site-footer-column" key={group.en}>
            <p className="site-footer-column-title">
              <T tl={group.tl} en={group.en} />
            </p>
            <ul>
              {group.links.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>
                    <T tl={item.tl} en={item.en} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="site-footer-column">
          <p className="site-footer-column-title">
            <T tl="Lokasyon" en="Location" />
          </p>
          <address className="not-italic">
            Barangay Bacungan
            <br />
            Naujan, Oriental Mindoro
          </address>
        </div>
      </nav>

      <div className="site-footer-mark">
        <div className="site-footer-wordmark" aria-hidden="true">
          {wordmarkLayers.map((className) => (
            <p className={className} key={className}>
              Sangguniang Kabataan
              <br />
              Barangay Bacungan
            </p>
          ))}
        </div>
      </div>

      <div className="site-footer-meta">
        <p>Copyright © 2026 SK Barangay Bacungan</p>
        <p>
          <T tl="Nakalaan ang lahat ng karapatan." en="All rights reserved." />
        </p>
      </div>
    </footer>
  );
}
