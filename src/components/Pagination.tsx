interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Accepted for existing callers; the pager no longer prints a range. */
  totalItems?: number;
  itemsPerPage?: number;
}

const LINK = 'text-night-200 transition-colors hover:text-brand disabled:pointer-events-none disabled:text-night-600';

/** Previous, page number, next. */
export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-between text-sm text-night-400">
      <button type="button" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage <= 1} className={LINK}>
        Previous
      </button>
      <span>
        Page {currentPage} of {totalPages}
      </span>
      <button type="button" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage >= totalPages} className={LINK}>
        Next
      </button>
    </nav>
  );
}
