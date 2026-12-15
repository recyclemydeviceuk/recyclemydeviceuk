import { Star } from 'lucide-react';

/** Read-only star rating. */
export default function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={`h-4 w-4 ${star <= rating ? 'fill-brand text-brand' : 'text-night-600'}`} />
      ))}
    </span>
  );
}
