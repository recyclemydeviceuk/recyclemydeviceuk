import { pounds } from '../../seo/prices';

/** A price whose digits roll like a counter when it changes. The plain price is there for screen readers and Google. */
export default function RollingPrice({ value }: { value: number }) {
  const characters = pounds(value).split('');
  return (
    <span className="inline-flex leading-none">
      <span className="sr-only">{pounds(value)}</span>
      <span aria-hidden="true" className="inline-flex tabular-nums">
        {characters.map((character, index) => {
          // Counted from the right, so the pounds column stays the pounds column when £99 becomes £105
          const key = characters.length - index;
          return /\d/.test(character) ? (
            <span key={key} className="rolling-digit">
              <span style={{ transform: `translateY(-${Number(character) * 10}%)` }} />
            </span>
          ) : (
            <span key={`${key}${character}`} data-character={character} className="before:content-[attr(data-character)]" />
          );
        })}
      </span>
    </span>
  );
}
