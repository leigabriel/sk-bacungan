"use client";

import { RecordForm } from "@/components/admin/RecordForm";
import { PasswordForm, ProfileForm } from "@/components/resident/AccountForms";
import { Async } from "@/components/ui/States";
import type { Settings } from "@/lib/database";
import { unwrap, useQuery } from "@/lib/query";
import { refreshSession, signOut, useSession } from "@/lib/session";
import { db } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";

export default function AdminSettings() {
  const { profile } = useSession();
  const { data, error, loading, reload } = useQuery<Settings>(async (client) =>
    unwrap(await client.from("site_settings").select("*").single()),
  );

  const toggleNotify = async (value: boolean) => {
    if (!profile) return;
    const { error: cause } = await db()
      .from("profiles")
      .update({ notify_messages: value })
      .eq("id", profile.id);
    if (cause) toast.error(cause);
    else toast.success("Your notification setting was saved.");
    refreshSession();
  };

  return (
    <>
      <div className="chart-grid">
        <section className="panel">
          <header className="panel-head">
            <h2>Admin profile</h2>
          </header>
          {profile && <ProfileForm profile={profile} />}
        </section>

        <section className="panel">
          <header className="panel-head">
            <h2>Platform information and content</h2>
          </header>
          <Async
            loading={loading}
            error={error}
            empty={!data}
            onRetry={reload}
          >
            {data && (
              <RecordForm
                key={JSON.stringify(data)}
                table="site_settings"
                row={{ ...data }}
                onSaved={() => {
                  toast.success("The website settings were saved.");
                  reload();
                }}
                fields={[
                  { name: "office_address", label: "Office address", required: true },
                  { name: "contact_email", label: "Public email", type: "email" },
                  { name: "contact_phone", label: "Public phone" },
                  {
                    name: "facebook_url",
                    label: "Facebook page (https://…)",
                    type: "url",
                  },
                  {
                    name: "accept_messages",
                    label: "Accept messages from the Contact form",
                    type: "checkbox",
                  },
                ]}
              />
            )}
          </Async>
        </section>

        <section className="panel">
          <header className="panel-head">
            <h2>Notifications</h2>
          </header>
          <label className="field field-check">
            <input
              type="checkbox"
              checked={profile?.notify_messages ?? false}
              onChange={(event) => toggleNotify(event.target.checked)}
            />
            <span>Show a badge for new community messages</span>
          </label>
        </section>

        <section className="panel">
          <header className="panel-head">
            <h2>Account security</h2>
          </header>
          <PasswordForm />
          <button
            type="button"
            className="button is-quiet"
            onClick={() => signOut("global")}
          >
            Sign out of all devices
          </button>
        </section>
      </div>
    </>
  );
}
