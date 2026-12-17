import { Loader2 } from 'lucide-react';

/** Fills a page or card while it loads, or says what went wrong. */
export default function Loading({ error, onRetry }: { error?: string; onRetry?: () => void }) {
  return (
    <div className="card px-6 py-16 text-center">
      {error ? (
        <>
          <p className="font-semibold text-ink-1000">{error}</p>
          {onRetry && (
            <button type="button" onClick={onRetry} className="panel-btn panel-btn-outline mt-4">
              Try again
            </button>
          )}
        </>
      ) : (
        <Loader2 aria-label="Loading" className="mx-auto h-8 w-8 animate-spin text-brand" />
      )}
    </div>
  );
}
