import type { ReactNode } from "react";
import { T } from "@/components/T";
import { Spinner } from "@/components/ui/Spinner";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type AsyncProps = {
  loading: boolean;
  error: string | null;
  empty: boolean;
  emptyText?: ReactNode;
  onRetry?: () => void;
  children: ReactNode;
};

/** Shows loading, error, and empty states before the content. */
export function Async({
  loading,
  error,
  empty,
  emptyText,
  onRetry,
  children,
}: AsyncProps) {
  if (!isSupabaseConfigured) {
    return (
      <p className="state">
        <T
          tl="Hindi pa magamit ang bahaging ito. Bumalik mamaya."
          en="This section is not available right now. Please check back soon."
        />
      </p>
    );
  }
  if (error) {
    return (
      <p className="state is-error" role="alert">
        {error}{" "}
        {onRetry && (
          <button type="button" className="text-button" onClick={onRetry}>
            <T tl="Subukan muli" en="Try again" />
          </button>
        )}
      </p>
    );
  }
  if (loading && empty) {
    return (
      <p className="state is-loading" role="status">
        <Spinner large />
        <T tl="Naglo-load…" en="Loading…" />
      </p>
    );
  }
  if (empty) {
    return (
      <p className="state">
        {emptyText ?? <T tl="Wala pang tala." en="Nothing here yet." />}
      </p>
    );
  }
  return <>{children}</>;
}
