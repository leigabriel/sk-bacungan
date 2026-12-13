import { T } from "@/components/T";
import { PlaceholderNote } from "@/components/pages/PlaceholderNote";
import { Modal } from "@/components/ui/Modal";
import type { Official } from "@/data/officials";

type OfficialModalProps = { official: Official; onClose: () => void };

export function OfficialModal({ official, onClose }: OfficialModalProps) {
  return (
    <Modal title={official.position} onClose={onClose}>
      <div className="thumb modal-image" aria-hidden="true" />
      <dl className="modal-facts">
        <dt>Name</dt>
        <dd>
          <T tl="Pangalan ng opisyal" en="Name of official" />
        </dd>
        <dt>Committee</dt>
        <dd>
          <T tl="Itatalaga pa" en="To be assigned" />
        </dd>
        <dt>Term</dt>
        <dd>—</dd>
      </dl>
      <p>
        <T {...official.duties} />
      </p>
      <PlaceholderNote />
    </Modal>
  );
}
