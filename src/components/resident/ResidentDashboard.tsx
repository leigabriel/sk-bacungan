"use client";

import Link from "next/link";
import { T } from "@/components/T";
import { StatusPill } from "@/components/admin/ResourceManager";
import { EventList } from "@/components/public/EventList";
import { PasswordForm, ProfileForm } from "@/components/resident/AccountForms";
import { MessageForm } from "@/components/ui/MessageForm";
import { Async } from "@/components/ui/States";
import type { Message } from "@/lib/database";
import { formatDateTime } from "@/lib/format";
import { useAnnouncements } from "@/lib/public";
import { unwrap, useQuery } from "@/lib/query";
import { signOut, useSession } from "@/lib/session";

export function ResidentDashboard() {
  const { profile, loading } = useSession();

  return (
    <>
      <header className="about-hero hero-gradient dashboard-head">
        <p className="about-kicker">My account</p>
        <h1>{profile?.first_name || "Resident"}</h1>
        <button type="button" className="text-button" onClick={() => signOut()}>
          <T tl="Mag-sign out" en="Sign out" />
        </button>
      </header>

      <Async loading={loading} error={null} empty={!profile}>
        {profile && <Content id={profile.id} />}
      </Async>
    </>
  );
}

function Content({ id }: { id: string }) {
  const { profile } = useSession();
  const announcements = useAnnouncements();
  const messages = useQuery<Message[]>(async (client) =>
    unwrap(
      await client
        .from("community_messages")
        .select("*")
        .eq("user_id", id)
        .order("created_at", { ascending: false }),
    ),
  );
  const items = announcements.data
    ? [...announcements.data.upcoming, ...announcements.data.news].slice(0, 3)
    : [];

  return (
    <div className="dashboard">
      <section aria-labelledby="latest-title">
        <h2 className="list-title" id="latest-title">
          Announcements
        </h2>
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
      </section>

      <div className="dashboard-grid">
        <section aria-labelledby="profile-title">
          <h2 className="list-title" id="profile-title">
            Profile
          </h2>
          <p className="modal-note">{profile?.email}</p>
          {profile && <ProfileForm profile={profile} />}
        </section>

        <section aria-labelledby="password-title">
          <h2 className="list-title" id="password-title">
            Password
          </h2>
          <PasswordForm />
        </section>

        <section aria-labelledby="message-title">
          <h2 className="list-title" id="message-title">
            Send a message
          </h2>
          <MessageForm onSent={messages.reload} />
        </section>

        <section aria-labelledby="mine-title">
          <h2 className="list-title" id="mine-title">
            My messages
          </h2>
          <Async
            loading={messages.loading}
            error={messages.error}
            empty={!messages.data?.length}
            onRetry={messages.reload}
            emptyText={
              <T tl="Wala ka pang mensahe." en="You have no messages yet." />
            }
          >
            <ul className="feed">
              {messages.data?.map((message) => (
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
        </section>
      </div>
    </div>
  );
}
