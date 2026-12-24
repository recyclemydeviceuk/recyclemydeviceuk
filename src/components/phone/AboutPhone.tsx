import { PhoneDetails } from '../../seo/managed';
import { WrittenText } from '../page/Parts';

/** What the panel says about a phone: its introduction, specifications, pictures and text. */
export default function AboutPhone({ name, details }: { name: string; details?: PhoneDetails }) {
  const { content, description, gallery = [], specs = [] } = details || {};
  if (!content && !description && !gallery.length && !specs.length) return null;
  const hasText = Boolean(content || description);

  return (
    <section className="mt-16 sm:mt-24" aria-labelledby="about-phone">
      <h2 id="about-phone" className="section-title mb-6">
        About the {name}
      </h2>
      <div className={`grid grid-cols-1 gap-8 ${hasText && specs.length ? 'lg:grid-cols-[1.5fr,1fr] lg:gap-12' : ''}`}>
        {hasText && (
          <div>
            {description && <p className="max-w-3xl whitespace-pre-line leading-relaxed text-ink-700 sm:text-lg">{description}</p>}
            <WrittenText html={content} className={description ? 'mt-6' : ''} />
          </div>
        )}
        {specs.length > 0 && (
          <dl className="card divide-y divide-ink-200 self-start px-5 sm:px-6">
            {specs.map(({ label, value }) => (
              <div key={label} className="grid grid-cols-[minmax(0,0.8fr),minmax(0,1.2fr)] gap-4 py-3.5 text-sm">
                <dt className="font-medium text-ink-600">{label}</dt>
                <dd className="break-words font-semibold text-ink-1000">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {gallery.length > 0 && (
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {gallery.map(({ url, alt }) => (
            <li key={url} className="aspect-square overflow-hidden rounded-2xl bg-ink-100">
              <img src={url} alt={alt || name} width={800} height={800} loading="lazy" className="h-full w-full object-contain p-3" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
