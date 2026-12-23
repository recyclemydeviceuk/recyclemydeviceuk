import { RecyclerPrices } from '../../seo/prices';
import { countLabel } from '../../services/reviews';
import Stars from '../Stars';

/**
 * A recycler's scores in its offer row: from people who sold a phone here, and from the public review site an admin
 * added. The second always names the site and links to it, so nobody mistakes one for the other.
 */
export default function RecyclerRating({ recycler: { name, score, outsideRating } }: { recycler: RecyclerPrices }) {
  if (!score && !outsideRating) return <p className="text-[11px] text-ink-500 lg:text-sm">No reviews yet</p>;
  const line = 'mt-1 text-[11px] text-ink-600 lg:text-sm';

  return (
    <div className="space-y-2">
      {score && (
        <div>
          <Stars rating={score.average} size="h-3.5 w-3.5 lg:h-4 lg:w-4" />
          <p className={line}>
            <span className="font-semibold text-ink-1000">{score.average.toFixed(1)}</span> · {countLabel(score.count)}
          </p>
        </div>
      )}
      {outsideRating && (
        <div>
          <Stars rating={outsideRating.average} size="h-3.5 w-3.5 lg:h-4 lg:w-4" />
          <p className={line}>
            <span className="font-semibold text-ink-1000">{outsideRating.average.toFixed(1)}</span> ·{' '}
            <a
              href={outsideRating.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              aria-label={`${countLabel(outsideRating.count)} of ${name} on ${outsideRating.source}`}
              className="underline underline-offset-2 hover:text-brand-700"
            >
              {countLabel(outsideRating.count)} on {outsideRating.source}
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
