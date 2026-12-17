"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Home, Lock, Logout, Menu, Message, User, Xmark } from "reicon-react";
import { T } from "@/components/T";
import { StatusPill } from "@/components/admin/ResourceManager";
import { EventList } from "@/components/public/EventList";
import { PasswordForm, ProfileForm } from "@/components/resident/AccountForms";
import { MessageForm } from "@/components/ui/MessageForm";
import { Spinner } from "@/components/ui/Spinner";
import { Async } from "@/components/ui/States";
import type { Message as MessageRow } from "@/lib/database";
import { formatDateTime, fullName } from "@/lib/format";
import { useAnnouncements } from "@/lib/public";
import { unwrap, useQuery } from "@/lib/query";
import { signOut, useSession } from "@/lib/session";

const tabs = [
  { id: "overview", tl: "Buod", en: "Overview", Icon: Home },
  { id: "profile", tl: "Profile", en: "Profile", Icon: User },
  { id: "password", tl: "Password", en: "Password", Icon: Lock },
  { id: "messages", tl: "Mga mensahe", en: "Messages", Icon: Message },
] as const;

type TabId = (typeof tabs)[number]["id"];

const fromHash = (): TabId =>
  tabs.find((tab) => `#${tab.id}` === window.location.hash)?.id ?? "overview";

/** A page just for the signed-in resident's account, with its own layout. */
export function AccountShell() {
  const { profile, loading } = useSession();
  const [tab, setTab] = useState<TabId>("overview");
  const [open, setOpen] = useState(false);
  const closeMenu = useCallback(() => setOpen(false), []);
  const [leaving, setLeaving] = useState(false);
  const leave = () => {
    if (leaving) return;
    setLeaving(true);
    void signOut();
  };

  useEffect(() => {
    const sync = () => setTab(fromHash());
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const choose = (id: TabId) => {
    history.replaceState(history.state, "", `#${id}`);
    setTab(id);
    setOpen(false);
    window.scrollTo({ top: 0 });
  };

  const name = profile ? fullName(profile) : "";
  const initial = (profile?.first_name?.[0] ?? "R").toUpperCase();

  return (
    <div className="account">
      <header className="account-bar">
        <button
          type="button"
          className="account-icon account-menu"
          aria-expanded={open}
          aria-controls="account-nav"
          aria-label="Menu"
          onClick={() => setOpen((value) => !value)}
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <Link className="account-brand" href="/">
          <span aria-hidden="true">SK</span>
          <strong>Bacungan</strong>
        </Link>
        <Link className="account-back" href="/">
          <T tl="Bumalik sa website" en="Back to website" /> ↗
        </Link>
        <button
          type="button"
          className="account-signout"
          disabled={leaving}
          onClick={leave}
        >
          {leaving ? <Spinner /> : <Logout size={18} aria-hidden="true" />}
          <T tl="Mag-sign out" en="Sign out" />
        </button>
      </header>

      <div className="account-layout">
        <aside
          id="account-nav"
          className={`account-side${open ? " is-open" : ""}`}
          data-lenis-prevent=""
        >
          <button
            type="button"
            className="account-icon account-close"
            aria-label="Close menu"
            onClick={closeMenu}
          >
            <Xmark size={18} aria-hidden="true" />
          </button>
          <div className="account-id">
            <span aria-hidden="true">{initial}</span>
            <strong>{name || "…"}</strong>
            <small>{profile?.email}</small>
          </div>
          <nav aria-label="Account">
            {tabs.map(({ id, tl, en, Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={tab === id ? "page" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  choose(id);
                }}
              >
                <Icon size={18} aria-hidden="true" />
                <T tl={tl} en={en} />
              </a>
            ))}
          </nav>
          <button
            type="button"
            className="account-side-signout"
            disabled={leaving}
            onClick={leave}
          >
            {leaving ? <Spinner /> : <Logout size={18} aria-hidden="true" />}
            <T tl="Mag-sign out" en="Sign out" />
          </button>
        </aside>

        {open && (
          <button
            type="button"
            className="account-scrim"
            aria-label="Close menu"
            onClick={closeMenu}
          />
        )}

        <main className="account-main">
          <Async loading={loading} error={null} empty={!profile}>
            {profile && <Panel tab={tab} onGo={choose} />}
          </Async>
        </main>
      </div>
    </div>
  );
}

function Card({
  title,
  children,
  wide,
}: {
  title: ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <section className={`account-card${wide ? " is-wide" : ""}`}>
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}

function Panel({ tab, onGo }: { tab: TabId; onGo: (id: TabId) => void }) {
  const { profile } = useSession();
  const announcements = useAnnouncements();
  const messages = useQuery<MessageRow[]>(async (client) =>
    unwrap(
      await client
        .from("community_messages")
        .select("*")
        .eq("user_id", profile?.id ?? "")
        .order("created_at", { ascending: false }),
    ),
  );
  if (!profile) return null;

  const mine = messages.data ?? [];
  const open = mine.filter(
    (item) => item.status === "new" || item.status === "in_review",
  ).length;
  const items = announcements.data
    ? [...announcements.data.upcoming, ...announcements.data.news].slice(0, 3)
    : [];

  if (tab === "profile") {
    return (
      <>
        <PageTitle tl="Profile" en="Profile" />
        <Card title="Personal details">
          <p className="modal-note">{profile.email}</p>
          <ProfileForm profile={profile} />
        </Card>
      </>
    );
  }

  if (tab === "password") {
    return (
      <>
        <PageTitle tl="Password" en="Password" />
        <Card title="Change password">
          <PasswordForm />
        </Card>
      </>
    );
  }

  if (tab === "messages") {
    return (
      <>
        <PageTitle tl="Mga mensahe" en="Messages" />
        <div className="account-grid">
          <Card title="Send a message">
            <MessageForm onSent={messages.reload} />
          </Card>
          <Card title="My messages">
            <Async
              loading={messages.loading}
              error={messages.error}
              empty={!mine.length}
              onRetry={messages.reload}
              emptyText={
                <T tl="Wala ka pang mensahe." en="You have no messages yet." />
              }
            >
              <ul className="account-feed">
                {mine.map((message) => (
                  <li key={message.id}>
                    <span>{message.message}</span>
                    <small>
                      {formatDateTime(message.created_at)}{" "}
                      <StatusPill value={message.status} />
                    </small>
                  </li>
                ))}
              </ul>
            </Async>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <section className="account-welcome">
        <p>
          <T tl="Maligayang pagbabalik" en="Welcome back" />
        </p>
        <h1>{profile.first_name || "Resident"}</h1>
      </section>

      <ul className="account-stats">
        <li>
          <strong>{mine.length}</strong>
          <span>
            <T tl="Mga mensaheng ipinadala" en="Messages sent" />
          </span>
        </li>
        <li>
          <strong>{open}</strong>
          <span>
            <T tl="Naghihintay ng sagot" en="Awaiting reply" />
          </span>
        </li>
        <li>
          <strong>{mine.length - open}</strong>
          <span>
            <T tl="Nasagot na" en="Answered" />
          </span>
        </li>
      </ul>

      <Card title="Latest announcements" wide>
        <Async
          loading={announcements.loading}
          error={announcements.error}
          empty={!items.length}
          onRetry={announcements.reload}
        >
          <EventList events={items} />
        </Async>
        <Link className="section-more" href="/announcements">
          All announcements ↗
        </Link>
      </Card>

      <p className="account-links">
        <button type="button" onClick={() => onGo("messages")}>
          <T tl="Magpadala ng mensahe" en="Send a message" /> →
        </button>
        <button type="button" onClick={() => onGo("profile")}>
          <T tl="I-edit ang profile" en="Edit profile" /> →
        </button>
      </p>
    </>
  );
}

function PageTitle({ tl, en }: { tl: string; en: string }) {
  return (
    <h1 className="account-title">
      <T tl={tl} en={en} />
    </h1>
  );
}
