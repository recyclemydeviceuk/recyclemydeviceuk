import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

/** The first and last page, and the ones around the current page. 0 stands for a gap. */
function pagesToShow(current: number, last: number): number[] {
  const near = [1, current - 1, current, current + 1, last].filter((page) => page >= 1 && page <= last);
  const pages = [...new Set(near)].sort((a, b) => a - b);
  return pages.flatMap((page, index) => (index > 0 && page - pages[index - 1] > 1 ? [0, page] : [page]));
}

const BUTTON = 'flex h-10 min-w-10 items-center justify-center rounded-xl border px-2 text-sm font-semibold transition-colors disabled:opacity-40';

export default function Pagination({ currentPage, totalPages, totalItems, itemsPerPage, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;
  const first = (currentPage - 1) * itemsPerPage + 1;
  const last = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-ink-600">
        {first} to {last} of {totalItems}
      </p>
      <div className="flex gap-1.5">
        <button
          type="button"
          aria-label="Previous page"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className={`${BUTTON} border-ink-200 bg-white text-ink-700 hover:border-brand`}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pagesToShow(currentPage, totalPages).map((page, index) =>
          page === 0 ? (
            <span key={`gap-${index}`} className="flex items-end px-1 pb-2 text-ink-400">
              …
            </span>
          ) : (
            <button
              key={page}
              type="button"
              aria-label={`Page ${page}`}
              aria-current={page === currentPage ? 'page' : undefined}
              onClick={() => onPageChange(page)}
              className={`${BUTTON} ${page === currentPage ? 'border-brand bg-brand text-white' : 'border-ink-200 bg-white text-ink-700 hover:border-brand'}`}
            >
              {page}
            </button>
          ),
        )}
        <button
          type="button"
          aria-label="Next page"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className={`${BUTTON} border-ink-200 bg-white text-ink-700 hover:border-brand`}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
