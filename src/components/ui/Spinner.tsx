/** A small turning circle. Use `large` when it stands alone on a page or panel. */
export function Spinner({ large = false }: { large?: boolean }) {
  return (
    <span className={`spinner${large ? " is-large" : ""}`} aria-hidden="true" />
  );
}
