import { Modal } from "@/components/ui/Modal";
import type { Official } from "@/lib/database";
import { formatDate } from "@/lib/format";
import { thumbStyle } from "@/lib/thumb";

type OfficialModalProps = { official: Official; onClose: () => void };

export function OfficialModal({ official, onClose }: OfficialModalProps) {
  return (
    <Modal title={official.full_name} onClose={onClose}>
      <div
        className="thumb modal-image"
        aria-hidden="true"
        style={thumbStyle(official.image_url)}
      />
      <dl className="modal-facts">
        <dt>Position</dt>
        <dd>{official.position}</dd>
        <dt>Committee</dt>
        <dd>{official.committee || "—"}</dd>
        <dt>Term</dt>
        <dd>
          {formatDate(official.term_start)} – {formatDate(official.term_end)}
        </dd>
        <dt>Contact</dt>
        <dd>{official.contact || "—"}</dd>
      </dl>
    </Modal>
  );
}
