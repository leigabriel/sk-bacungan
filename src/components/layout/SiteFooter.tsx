import Link from "next/link";
import { ContactButton } from "@/components/ui/ContactButton";
import { LegalLink } from "@/components/ui/LegalLink";
import { navigation } from "@/data/navigation";

const footerNavigation = [
  { title: "Pages", links: navigation.slice(0, 4) },
  { title: "More", links: navigation.slice(4) },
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
                  {item.href ? (
                    <Link href={item.href}>{item.label}</Link>
                  ) : (
                    <ContactButton className="text-button">
                      {item.label}
                    </ContactButton>
                  )}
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
        <p className="site-footer-word" aria-hidden="true">
          Sangguniang Kabataan
          <br />
          Barangay Bacungan
        </p>
      </div>

      <div className="site-footer-meta">
        <p>Copyright © 2026 SK Barangay Bacungan</p>
        <p>Website by Lei Gabriel</p>
        <p>
          <LegalLink document="terms">Terms</LegalLink> ·{" "}
          <LegalLink document="privacy">Privacy</LegalLink>
        </p>
      </div>
    </footer>
  );
}
