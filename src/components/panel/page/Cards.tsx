import { ReactNode } from 'react';
import { PageChoice } from '../../../hooks/useSitePages';
import { LinkItem, Picture } from '../../../seo/managed';
import type { Faq } from '../../FaqList';
import ImagePicker from '../ImagePicker';
import Rows from './Rows';

/** The parts of a page that phones, landing pages, website pages and articles all have. */

export function Card({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="text-lg font-bold text-ink-1000">{title}</h2>
      {hint && <p className="mt-1 text-sm text-ink-600">{hint}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function FaqsCard({ value, onChange, hint }: { value: Faq[]; onChange: (faqs: Faq[]) => void; hint?: string }) {
  return (
    <Card title="Questions and answers" hint={hint || 'Shown on the page, and sent to Google as FAQ schema.'}>
      <Rows items={value} onChange={onChange} blank={{ question: '', answer: '' }} addLabel="Add a question" noun="question">
        {(faq, change, index) => (
          <div className="space-y-2">
            <input
              value={faq.question}
              onChange={(event) => change({ question: event.target.value })}
              aria-label={`Question ${index + 1}`}
              placeholder="Question"
              maxLength={200}
              className="panel-input w-full font-semibold"
            />
            <textarea
              value={faq.answer}
              onChange={(event) => change({ answer: event.target.value })}
              aria-label={`Answer ${index + 1}`}
              placeholder="Answer"
              rows={3}
              maxLength={1500}
              className="panel-input w-full"
            />
          </div>
        )}
      </Rows>
    </Card>
  );
}

/** Suggestions for an address box. Give the box list={PAGE_LIST}. */
export const PAGE_LIST = 'site-pages';
export function PageSuggestions({ pages }: { pages: PageChoice[] }) {
  return (
    <datalist id={PAGE_LIST}>
      {pages.map(({ path, name }) => (
        <option key={path} value={path}>
          {name}
        </option>
      ))}
    </datalist>
  );
}

export function LinksCard({ value, onChange, pages }: { value: LinkItem[]; onChange: (links: LinkItem[]) => void; pages: PageChoice[] }) {
  /** Choosing one of our pages fills in the words too. */
  const nameOf = (url: string) => pages.find(({ path }) => path === url)?.name;
  return (
    <Card title="Internal links" hint="Buttons near the end of the page. Start typing a page’s name or address to choose it.">
      <Rows items={value} onChange={onChange} blank={{ label: '', url: '' }} addLabel="Add a link" noun="link" short>
        {(link, change, index) => (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              value={link.url}
              onChange={(event) => {
                const url = event.target.value;
                change({ url, ...(!link.label && nameOf(url) && { label: nameOf(url) }) });
              }}
              list={PAGE_LIST}
              aria-label={`Address of link ${index + 1}`}
              placeholder="/sell/iphone-17"
              maxLength={300}
              className="panel-input w-full"
            />
            <input
              value={link.label}
              onChange={(event) => change({ label: event.target.value })}
              aria-label={`Words of link ${index + 1}`}
              placeholder="Words to show"
              maxLength={100}
              className="panel-input w-full"
            />
          </div>
        )}
      </Rows>
    </Card>
  );
}

export const SPEC_LABELS = ['Released', 'Screen', 'Processor', 'Memory', 'Storage', 'Main camera', 'Front camera', 'Battery', 'Charging', '5G', 'SIM', 'Colours', 'Size', 'Weight', 'Water resistance', 'Model numbers'];

export function SpecsCard({ value, onChange }: { value: { label: string; value: string }[]; onChange: (specs: { label: string; value: string }[]) => void }) {
  const unused = SPEC_LABELS.filter((label) => !value.some((spec) => spec.label === label));
  return (
    <Card title="Specifications" hint="Shown as a table on the phone’s page.">
      <Rows items={value} onChange={onChange} blank={{ label: unused[0] || '', value: '' }} addLabel="Add a specification" noun="specification" short>
        {(spec, change, index) => (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr,1.6fr]">
            <input value={spec.label} onChange={(event) => change({ label: event.target.value })} list="spec-labels" aria-label={`Name of specification ${index + 1}`} maxLength={60} className="panel-input w-full" />
            <input value={spec.value} onChange={(event) => change({ value: event.target.value })} aria-label={`Specification ${index + 1}`} placeholder="6.3 inch OLED" maxLength={200} className="panel-input w-full" />
          </div>
        )}
      </Rows>
      <datalist id="spec-labels">
        {SPEC_LABELS.map((label) => (
          <option key={label} value={label} />
        ))}
      </datalist>
    </Card>
  );
}

export function GalleryCard({ value, onChange }: { value: Picture[]; onChange: (pictures: Picture[]) => void }) {
  return (
    <Card title="More pictures" hint="Shown lower down the phone’s page. The main picture is on the right.">
      <Rows items={value} onChange={onChange} blank={{ url: '', alt: '' }} addLabel="Add a picture" noun="picture" max={12}>
        {(picture, change, index) => (
          <div className="grid grid-cols-[6rem,1fr] items-start gap-3">
            <ImagePicker value={picture.url} onChange={(url) => change({ url })} folder="devices" />
            <input
              value={picture.alt || ''}
              onChange={(event) => change({ alt: event.target.value })}
              aria-label={`What picture ${index + 1} shows`}
              placeholder="Alt text: what it shows"
              maxLength={200}
              className="panel-input w-full"
            />
          </div>
        )}
      </Rows>
    </Card>
  );
}
