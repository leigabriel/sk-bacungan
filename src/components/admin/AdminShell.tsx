"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Bell, Grid, Logout, Menu, Setting, SidebarLeft } from "reicon-react";
import { AdminSearch } from "@/components/admin/AdminSearch";
import { NotifyPanel } from "@/components/admin/NotifyPanel";
import { Spinner } from "@/components/ui/Spinner";
import { adminGroups, adminSections } from "@/components/admin/sections";
import type { Message } from "@/lib/database";
import { fullName } from "@/lib/format";
import { unwrap, useQuery } from "@/lib/query";
import { signOut, useSession } from "@/lib/session";

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { profile } = useSession();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [alerts, setAlerts] = useState(false);
  const closeAlerts = useCallback(() => setAlerts(false), []);
  const [leaving, setLeaving] = useState(false);
  const current =
    adminSections.find((section) => section.href === pathname) ??
    adminSections[0];
  const isOverview = current.href === "/admin";
  const notify = profile?.notify_messages ?? false;
  const name = profile ? fullName(profile) || "Admin" : "";
  const initial = (profile?.first_name?.[0] ?? "A").toUpperCase();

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
      <div className="admin-frame">
        <aside
          id="admin-sidebar"
          className={`admin-sidebar${open ? " is-open" : ""}`}
          data-lenis-prevent=""
        >
          <Link className="admin-workspace" href="/" title="View website">
            <span className="admin-logo" aria-hidden="true">
              SK
            </span>
            <span className="admin-label">
              <small>Admin panel</small>
              <strong>SK Bacungan</strong>
            </span>
          </Link>

          <div className="admin-groups">
            {adminGroups.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <p className="admin-label">{group.title}</p>
                {group.items.map(({ href, label, Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    title={label}
                    aria-current={href === current.href ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span className="admin-label">{label}</span>
                  </Link>
                ))}
              </nav>
            ))}
          </div>

          <button
            type="button"
            className="admin-collapse"
            aria-pressed={collapsed}
            onClick={() => setCollapsed((value) => !value)}
          >
            <SidebarLeft size={18} aria-hidden="true" />
            <span className="admin-label">Collapse menu</span>
          </button>

          <Link className="admin-user" href="/admin/settings" title="Settings">
            <span className="admin-avatar" aria-hidden="true">
              {initial}
            </span>
            <span className="admin-label">
              <strong>{name || "…"}</strong>
              <small>Administrator</small>
            </span>
          </Link>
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
            <p className="admin-crumbs">
              <Link href="/admin">Admin</Link>
              <span aria-hidden="true">›</span>
              <b>{current.label}</b>
            </p>
            <AdminSearch sections={adminSections} />
            <button
              type="button"
              className="icon-button"
              aria-haspopup="dialog"
              aria-expanded={alerts}
              aria-label={`Notifications, ${count} new`}
              title="Notifications"
              onClick={() => setAlerts((value) => !value)}
            >
              <Bell size={20} aria-hidden="true" />
              {count > 0 && <span className="badge">{count}</span>}
            </button>
            <details className="admin-account" key={pathname}>
              <summary className="icon-button" aria-label="Account menu">
                {initial}
              </summary>
              <div>
                <p>
                  <strong>{name || "…"}</strong>
                  <span>{profile?.email}</span>
                </p>
                <Link href="/admin/settings">
                  <Setting size={18} aria-hidden="true" /> Settings
                </Link>
                <Link href="/">
                  <Grid size={18} aria-hidden="true" /> View website
                </Link>
                <button
                  type="button"
                  disabled={leaving}
                  onClick={() => {
                    setLeaving(true);
                    void signOut();
                  }}
                >
                  {leaving ? (
                    <Spinner />
                  ) : (
                    <Logout size={18} aria-hidden="true" />
                  )}{" "}
                  {leaving ? "Signing out…" : "Sign out"}
                </button>
              </div>
            </details>
          </header>

          {alerts && <NotifyPanel enabled={notify} onClose={closeAlerts} />}

          <div className="admin-scroll" data-lenis-prevent="">
            <main className="admin-content">
              {!isOverview && (
                <div className="admin-page-head">
                  <div>
                    <h1>{current.label}</h1>
                    <p>{current.blurb}</p>
                  </div>
                </div>
              )}
              {children}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
