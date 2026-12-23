import { ReactNode } from 'react';
import { SeoFields } from '../../../seo/managed';
import { slugify } from '../../../seo/phones';
import Badge from '../Badge';
import Field from '../Field';
import { Card, PAGE_LIST } from './Cards';

const SITE = 'recyclemydevice.co.uk';
const cut = (text: string, length: number) => (text.length > length ? `${text.slice(0, length).trimEnd()}…` : text);

/** How a page will look in Google's results. */
export function GooglePreview({ address, title, description }: { address: string; title: string; description: string }) {
  return (
    <div className="rounded-xl border border-ink-200 p-4">
      <p className="truncate text-xs text-ink-600">
        {SITE}
        {address
          .split('/')
          .filter(Boolean)
          .map((part) => ` › ${part}`)
          .join('')}
      </p>
      <p className="mt-1 break-words text-lg font-semibold leading-snug text-brand-700">{cut(title, 60)}</p>
      <p className="mt-1 break-words text-sm leading-relaxed text-ink-700">{cut(description, 160)}</p>
    </div>
  );
}

/** Index or noindex, in words. */
export function IndexSwitch({ noindex, onChange }: { noindex: boolean; onChange: (noindex: boolean) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-ink-800">Show it in Google?</legend>
      <div className="grid grid-cols-2 gap-2">
        {[
          { value: false, label: 'Index', hint: 'Yes, show it' },
          { value: true, label: 'Noindex', hint: 'No, keep it out' },
        ].map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={noindex === option.value}
            onClick={() => onChange(option.value)}
            className={`rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-colors ${
              noindex === option.value ? 'border-brand bg-brand text-white' : 'border-ink-200 bg-white text-ink-700 hover:border-brand'
            }`}
          >
            {option.label}
            <span className="block text-xs font-normal">{option.hint}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

interface SeoCardProps {
  value: SeoFields;
  onChange: (seo: SeoFields) => void;
  /** What the website uses while a box is empty. */
  usual: { title: string; description: string };
  /** The part of the address before the slug: "/sell/" */
  folder: string;
  /** Leave out for pages whose address can't change. */
  slug?: { value: string; usual: string; onChange: (slug: string) => void; hint?: ReactNode };
  /** The whole address, for pages whose address can't change. */
  path?: string;
}

/** Everything about a page that is only for search engines. */
export default function SeoCard({ value, onChange, usual, folder, slug, path = '' }: SeoCardProps) {
  const set = (part: Partial<SeoFields>) => onChange({ ...value, ...part });
  const title = value.title || usual.title;
  const description = value.description || usual.description;
  const address = slug ? `${folder}${slugify(slug.value || slug.usual) || 'your-page'}` : path;

  return (
    <Card title="SEO">
      <div className="-mt-2">
        <Badge tone={value.noindex ? 'outline' : 'green'}>{value.noindex ? 'Hidden from Google' : 'Google can show it'}</Badge>
      </div>
      <Field label="SEO title" optional hint={`${title.length} of 60 characters. Left empty, the website writes one.`}>
        <input value={value.title || ''} onChange={(event) => set({ title: event.target.value })} maxLength={120} placeholder={usual.title} className="panel-input w-full" />
      </Field>
      <Field label="Meta description" optional hint={`${description.length} of 160 characters. Left empty, the website writes one.`}>
        <textarea value={value.description || ''} onChange={(event) => set({ description: event.target.value })} rows={4} maxLength={320} placeholder={usual.description} className="panel-input w-full" />
      </Field>
      {slug ? (
        <Field label="URL slug" hint={slug.hint || `${SITE}${address}`}>
          <input
            value={slug.value}
            onChange={(event) => slug.onChange(event.target.value)}
            onBlur={() => slug.onChange(slugify(slug.value))}
            maxLength={100}
            placeholder={slugify(slug.usual)}
            className="panel-input w-full"
          />
        </Field>
      ) : (
        <Field label="URL" hint="This page is part of the website, so its address stays the same.">
          <input value={path} readOnly disabled className="panel-input w-full" />
        </Field>
      )}
      <GooglePreview address={address} title={title} description={description} />
      <IndexSwitch noindex={Boolean(value.noindex)} onChange={(noindex) => set({ noindex })} />
      <Field label="Canonical URL" optional hint="Leave this empty. Only fill it in when another page says the same thing and should get the credit.">
        <input value={value.canonical || ''} onChange={(event) => set({ canonical: event.target.value })} list={PAGE_LIST} maxLength={300} className="panel-input w-full" />
      </Field>
    </Card>
  );
}
