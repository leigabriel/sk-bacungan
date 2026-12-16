import { Markup } from "@/components/ui/Markup";
import { Modal } from "@/components/ui/Modal";
import type { Official } from "@/lib/database";
import { formatDate, safeUrl } from "@/lib/format";
import { officialRoles } from "@/lib/options";
import { thumbStyle } from "@/lib/thumb";

type OfficialModalProps = { official: Official; onClose: () => void };

/** The term, only for the parts that are filled in. */
export function termOf(official: Official) {
  const { term_start: start, term_end: end } = official;
  if (start && end) return `${formatDate(start)} – ${formatDate(end)}`;
  if (start) return `From ${formatDate(start)}`;
  if (end) return `Until ${formatDate(end)}`;
  return "";
}

export function OfficialModal({ official, onClose }: OfficialModalProps) {
  const term = termOf(official);
  const profile = safeUrl(official.profile_url);
  const role = officialRoles.find((item) => item.value === official.role)?.label;

  return (
    <Modal title={official.full_name} onClose={onClose}>
      <div
        className="thumb modal-image"
        role="img"
        aria-label={`Photo of ${official.full_name}`}
        style={thumbStyle(official.image_url)}
      />
      <dl className="modal-facts">
        <dt>Position</dt>
        <dd>{official.position}</dd>
        {role && role !== official.position && (
          <>
            <dt>Role</dt>
            <dd>{role}</dd>
          </>
        )}
        {official.committee && (
          <>
            <dt>Committee</dt>
            <dd>{official.committee}</dd>
          </>
        )}
        {term && (
          <>
            <dt>Term</dt>
            <dd>{term}</dd>
          </>
        )}
        {official.contact && (
          <>
            <dt>Contact</dt>
            <dd>{official.contact}</dd>
          </>
        )}
        {official.public_email && (
          <>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${official.public_email}`}>{official.public_email}</a>
            </dd>
          </>
        )}
      </dl>
      {official.bio && <Markup text={official.bio} />}
      {official.responsibilities && (
        <Markup text={`## Responsibilities\n\n${official.responsibilities}`} />
      )}
      {profile && (
        <p>
          <a className="text-button" href={profile} target="_blank" rel="noreferrer">
            Official profile ↗
          </a>
        </p>
      )}
    </Modal>
  );
}
