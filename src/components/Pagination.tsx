import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      // Show all pages if total is less than max visible
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);

      if (currentPage > 3) {
        pages.push('...');
      }

      // Show pages around current page
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (currentPage < totalPages - 2) {
        pages.push('...');
      }

      // Always show last page
      pages.push(totalPages);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="bg-night-900 rounded-xl border border-white/[0.08] shadow-sm px-6 py-4">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Results Info */}
        <div className="text-sm text-night-300">
          Showing <span className="font-semibold text-white">{startItem}</span> to{' '}
          <span className="font-semibold text-white">{endItem}</span> of{' '}
          <span className="font-semibold text-white">{totalItems}</span> results
        </div>

        {/* Page Numbers */}
        <div className="flex items-center gap-2">
          {/* First Page */}
          <button
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            className="p-2 rounded-lg border border-white/[0.08] hover:border-brand/70 hover:bg-brand-200 hover:text-night-950 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-white/[0.14] disabled:hover:bg-white/[0.06] disabled:hover:text-night-500"
            title="First page"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>

          {/* Previous Page */}
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-2 rounded-lg border border-white/[0.08] hover:border-brand/70 hover:bg-brand-200 hover:text-night-950 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-white/[0.14] disabled:hover:bg-white/[0.06] disabled:hover:text-night-500"
            title="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Page Numbers */}
          {pageNumbers.map((page, index) => (
            <React.Fragment key={index}>
              {page === '...' ? (
                <span className="px-3 py-2 text-night-500">...</span>
              ) : (
                <button
                  onClick={() => onPageChange(page as number)}
                  className={`min-w-[40px] px-3 py-2 rounded-lg border font-semibold transition-all ${
                    currentPage === page
                      ? 'bg-brand border-brand text-night-950 shadow-md'
                      : 'border-white/[0.08] text-night-200 hover:border-brand/70 hover:bg-brand-200 hover:text-night-950'
                  }`}
                >
                  {page}
                </button>
              )}
            </React.Fragment>
          ))}

          {/* Next Page */}
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-2 rounded-lg border border-white/[0.08] hover:border-brand/70 hover:bg-brand-200 hover:text-night-950 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-white/[0.14] disabled:hover:bg-white/[0.06] disabled:hover:text-night-500"
            title="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Last Page */}
          <button
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages}
            className="p-2 rounded-lg border border-white/[0.08] hover:border-brand/70 hover:bg-brand-200 hover:text-night-950 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-white/[0.14] disabled:hover:bg-white/[0.06] disabled:hover:text-night-500"
            title="Last page"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>

        {/* Page Jump (Optional) */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-night-300 hidden lg:block">Go to page:</span>
          <input
            type="number"
            min="1"
            max={totalPages}
            value={currentPage}
            onChange={(e) => {
              const page = parseInt(e.target.value);
              if (page >= 1 && page <= totalPages) {
                onPageChange(page);
              }
            }}
            className="w-16 px-3 py-2 border border-white/[0.08] rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all"
          />
        </div>
      </div>
    </div>
  );
};

export default Pagination;
