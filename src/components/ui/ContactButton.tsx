"use client";

import { useState, type ReactNode } from "react";
import { T } from "@/components/T";
import { Modal } from "@/components/ui/Modal";

type ContactButtonProps = {
  children: ReactNode;
  className?: string;
  onOpen?: () => void;
};

// Fields have no `name` on purpose: nothing is submitted until messaging exists.
export function ContactButton({
  children,
  className,
  onOpen,
}: ContactButtonProps) {
  const [open, setOpen] = useState(false);
  const [tried, setTried] = useState(false);

  return (
    <>
      <button
        type="button"
        className={className}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          setTried(false);
          onOpen?.();
        }}
      >
        {children}
      </button>
      {open && (
        <Modal title="Contact" onClose={() => setOpen(false)}>
          <dl className="modal-facts">
            <dt>Location</dt>
            <dd>Barangay Bacungan, Naujan, Oriental Mindoro</dd>
            <dt>Email and Phone</dt>
            <dd>
              <T tl="Ilalagay pa." en="To be added." />
            </dd>
            <dt>Social Media</dt>
            <dd>
              <T tl="Ilalagay pa." en="To be added." />
            </dd>
          </dl>
          <form
            className="modal-form"
            method="post"
            onSubmit={(event) => {
              event.preventDefault();
              setTried(true);
            }}
          >
            <label>
              <span>
                <T tl="Pangalan" en="Name" />
              </span>
              <input required autoComplete="name" />
            </label>
            <label>
              <span>Email</span>
              <input required type="email" autoComplete="email" />
            </label>
            <label>
              <span>
                <T tl="Mensahe" en="Message" />
              </span>
              <textarea required rows={4} />
            </label>
            <button type="submit" className="modal-submit">
              <T tl="Ipadala" en="Send message" />
            </button>
            <p className="modal-note" role="status">
              {tried ? (
                <T
                  tl="Hindi naipadala ang iyong mensahe. Hindi pa aktibo ang form na ito."
                  en="Your message was not sent. This form is not active yet."
                />
              ) : (
                <T
                  tl="Hindi pa aktibo ang pagpapadala ng mensahe."
                  en="Sending messages is not active yet."
                />
              )}
            </p>
          </form>
        </Modal>
      )}
    </>
  );
}
