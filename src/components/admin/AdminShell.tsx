"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  Bell,
  ChartBar,
  DocumentText,
  Grid,
  Logout,
  Menu,
  Messages,
  Setting,
  SidebarLeft,
  Users,
  UserId,
  Volume,
  Wallet,
} from "reicon-react";
import type { Message } from "@/lib/database";
import { fullName } from "@/lib/format";
import { unwrap, useQuery } from "@/lib/query";
import { signOut, useSession } from "@/lib/session";

const sections = [
  { href: "/admin", label: "Overview", Icon: Grid },
  { href: "/admin/announcements", label: "Announcements", Icon: Volume },
  { href: "/admin/transparency", label: "Transparency", Icon: Wallet },
  { href: "/admin/officials", label: "SK Officials", Icon: UserId },
  { href: "/admin/blogs", label: "Blogs and Articles", Icon: DocumentText },
  { href: "/admin/residents", label: "Resident Management", Icon: Users },
  { href: "/admin/community", label: "Community Management", Icon: Messages },
  { href: "/admin/reports", label: "Reports and Analytics", Icon: ChartBar },
  { href: "/admin/logs", label: "Activity Logs", Icon: Activity },
  { href: "/admin/settings", label: "Settings", Icon: Setting },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { profile } = useSession();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const current =
    sections.find((section) => section.href === pathname) ?? sections[0];
  const notify = profile?.notify_messages ?? false;

  const unread = useQuery<Pick<Message, "id">[]>(
    async (client) =>
      unwrap(
        await client
          .from("community_messages")
          .select("id")
          .eq("status", "new")
          .limit(100),
      ),
    pathname,
  );
  const count = notify ? (unread.data?.length ?? 0) : 0;

  useEffect(() => {
    document.documentElement.lang = "en";
    document.title = `${current.label} — SK Admin`;
  }, [current.label]);

  return (
    <div className={`admin${collapsed ? " is-collapsed" : ""}`}>
      <aside
        id="admin-sidebar"
        className={`admin-sidebar${open ? " is-open" : ""}`}
        data-lenis-prevent=""
      >
        <Link className="admin-brand" href="/">
          <span>SK</span> <span className="admin-label">Bacungan Admin</span>
        </Link>
        <nav aria-label="Admin sections">
          {sections.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              title={label}
              aria-current={href === current.href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <Icon size={20} aria-hidden="true" />
              <span className="admin-label">{label}</span>
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className="admin-collapse"
          aria-pressed={collapsed}
          onClick={() => setCollapsed((value) => !value)}
        >
          <SidebarLeft size={20} aria-hidden="true" />
          <span className="admin-label">Collapse</span>
        </button>
      </aside>

      {open && (
        <button
          type="button"
          className="admin-scrim"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="admin-main">
        <header className="admin-header">
          <button
            type="button"
            className="icon-button admin-menu"
            aria-expanded={open}
            aria-controls="admin-sidebar"
            aria-label="Menu"
            onClick={() => setOpen((value) => !value)}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <div className="admin-title">
            <p>
              <Link href="/admin">Admin</Link> / {current.label}
            </p>
            <h1>{current.label}</h1>
          </div>
          <Link className="button admin-quick" href="/admin/announcements?new=1">
            New announcement
          </Link>
          <Link
            className="icon-button"
            href="/admin/community"
            aria-label={`${count} new messages`}
          >
            <Bell size={20} aria-hidden="true" />
            {count > 0 && <span className="badge">{count}</span>}
          </Link>
          <details className="admin-account" key={pathname}>
            <summary className="icon-button" aria-label="Account menu">
              {profile?.first_name?.[0]?.toUpperCase() ?? "A"}
            </summary>
            <div>
              <p>
                <strong>{profile ? fullName(profile) || "Admin" : "…"}</strong>
                <span>{profile?.email}</span>
              </p>
              <Link href="/admin/settings">
                <Setting size={18} aria-hidden="true" /> Settings
              </Link>
              <Link href="/">
                <Grid size={18} aria-hidden="true" /> View website
              </Link>
              <button type="button" onClick={() => signOut()}>
                <Logout size={18} aria-hidden="true" /> Sign out
              </button>
            </div>
          </details>
        </header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
