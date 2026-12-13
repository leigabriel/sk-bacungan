"use client";

import { useState, type ReactNode } from "react";
import { T } from "@/components/T";
import { MessageForm } from "@/components/ui/MessageForm";
import { Modal } from "@/components/ui/Modal";
import type { Settings } from "@/lib/database";
import { safeUrl } from "@/lib/format";
import { unwrap, useQuery } from "@/lib/query";

type ContactButtonProps = {
  children: ReactNode;
  className?: string;
  onOpen?: () => void;
};

function ContactDetails() {
  const { data } = useQuery<Settings | null>(async (client) =>
    unwrap(await client.from("site_settings").select("*").maybeSingle()),
  );
  const facebook = safeUrl(data?.facebook_url);
  const none = <T tl="Ilalagay pa." en="To be added." />;

  return (
    <>
      <dl className="modal-facts">
        <dt>Location</dt>
        <dd>
          {data?.office_address ?? "Barangay Bacungan, Naujan, Oriental Mindoro"}
        </dd>
        <dt>Email</dt>
        <dd>{data?.contact_email || none}</dd>
        <dt>Phone</dt>
        <dd>{data?.contact_phone || none}</dd>
        <dt>Facebook</dt>
        <dd>
          {facebook ? (
            <a href={facebook} target="_blank" rel="noreferrer">
              {facebook.replace(/^https?:\/\/(www\.)?/, "")}
            </a>
          ) : (
            none
          )}
        </dd>
      </dl>
      {data?.accept_messages === false ? (
        <p className="modal-note">
          <T
            tl="Sarado muna ang pagpapadala ng mensahe."
            en="Messages are closed for now."
          />
        </p>
      ) : (
        <MessageForm />
      )}
    </>
  );
}

export function ContactButton({
  children,
  className,
  onOpen,
}: ContactButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={className}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          onOpen?.();
        }}
      >
        {children}
      </button>
      {open && (
        <Modal title="Contact" onClose={() => setOpen(false)}>
          <ContactDetails />
        </Modal>
      )}
    </>
  );
}
