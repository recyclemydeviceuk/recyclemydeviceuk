import { Star } from 'lucide-react';

/** Five stars, filled to the nearest tenth. */
export default function Stars({ rating, size = 'h-4 w-4', className = '' }: { rating: number; size?: string; className?: string }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className={`inline-flex flex-shrink-0 gap-0.5 ${className}`}>
      {[0, 1, 2, 3, 4].map((index) => {
        const filled = Math.min(Math.max(rating - index, 0), 1) * 100;
        return (
          <span key={index} className={`relative inline-block ${size}`}>
            <Star className="absolute inset-0 h-full w-full fill-ink-200 text-ink-200" />
            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${filled}%` }}>
              <Star className={`max-w-none fill-brand text-brand ${size}`} />
            </span>
          </span>
        );
      })}
    </span>
  );
}
