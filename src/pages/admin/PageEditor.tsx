import { ExternalLink, Eye, Loader2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import LandingView from '../../components/page/LandingView';
import ArticleEditor from '../../components/panel/ArticleEditor';
import Badge from '../../components/panel/Badge';
import Field from '../../components/panel/Field';
import ImagePicker from '../../components/panel/ImagePicker';
import Loading from '../../components/panel/Loading';
import { ConfirmModal } from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import { Card, FaqsCard, LinksCard, PageSuggestions } from '../../components/panel/page/Cards';
import PhonePicker from '../../components/panel/page/PhonePicker';
import SeoCard from '../../components/panel/page/SeoCard';
import PanelPage from '../../components/panel/PanelPage';
import { useLoad } from '../../hooks/useLoad';
import { useSitePages } from '../../hooks/useSitePages';
import { useUnsaved } from '../../hooks/useUnsaved';
import { LinkItem, PageBlock, SeoFields, SitePage } from '../../seo/managed';
import { slugify } from '../../seo/phones';
import { compareRecyclers } from '../../seo/recyclers';
import { phonesFor } from '../../server/site';
import { adminAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { useCatalogue } from '../../services/catalogue';
import { useLivePrices } from '../../services/livePrices';
import { errorText, shortDate } from '../../utils/format';
import type { Faq } from '../../components/FaqList';
import { BLOCKS, TEMPLATES } from './pageTemplates';

interface Form {
  name: string;
  slug: string;
  template: string;
  heading: string;
  intro: string;
  content: string;
  image: string;
  imageAlt: string;
  blocks: PageBlock[];
  /** Database id of the brand. */
  brand: string;
  phones: string[];
  faqs: Faq[];
  links: LinkItem[];
  seo: SeoFields;
}

type Status = 'draft' | 'published';

export interface SavedPage extends Omit<Partial<Form>, 'slug' | 'brand'> {
  _id: string;
  kind: 'landing' | 'existing';
  path: string;
  brand?: string | null;
  status: Status;
  publishedAt?: string;
  updatedAt?: string;
}

const EMPTY: Form = { name: '', slug: '', template: 'blank', heading: '', intro: '', content: '', image: '', imageAlt: '', blocks: [], brand: '', phones: [], faqs: [], links: [], seo: {} };

const toForm = (page: SavedPage): Form => ({
  ...(Object.fromEntries(Object.entries(EMPTY).map(([key, empty]) => [key, page[key as keyof SavedPage] ?? empty])) as unknown as Form),
  slug: page.kind === 'landing' ? page.path.slice(1) : '',
});

/** What the page says at the moment, read from the website itself. */
function useLivePage(path: string | null) {
  const [live, setLive] = useState<{ title: string; description: string; heading: string } | null>(null);
  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    fetch(path)
      .then((response) => response.text())
      .then((html) => {
        const page = new DOMParser().parseFromString(html, 'text/html');
        if (!cancelled)
          setLive({
            title: page.title,
            description: page.querySelector('meta[name="description"]')?.getAttribute('content') || '',
            heading: page.querySelector('h1')?.textContent?.trim() || '',
          });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [path]);
  return live;
}

/** The whole page as visitors will see it, with today's prices. */
function Preview({ form, brand, onClose }: { form: Form; brand?: string; onClose: () => void }) {
  const { devices } = useCatalogue();
  const prices = useLivePrices();
  const page: SitePage = { ...form, kind: 'landing', path: `/${form.slug}`, brand };
  const phones = phonesFor(page, devices || [], prices);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Preview" className="fixed inset-0 z-[60] overflow-y-auto bg-white">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-ink-200 bg-white px-5 py-3">
        <p className="text-sm font-semibold text-ink-1000">Preview. Links are switched off here.</p>
        <button type="button" onClick={onClose} className="panel-btn panel-btn-outline">
          <X aria-hidden="true" className="h-4 w-4" /> Close
        </button>
      </div>
      <div className="pb-16" onClickCapture={(event) => (event.target as HTMLElement).closest('a') && event.preventDefault()}>
        <LandingView page={page} phones={phones} prices={prices} recyclers={compareRecyclers(brand ? phones : devices || [], prices)} />
      </div>
    </div>,
    document.body,
  );
}

/** Writes a landing page, or changes a page the website already has (?path=/how-it-works). */
export default function PageEditor() {
  const { id } = useParams<{ id: string }>();
  const [query] = useSearchParams();
  const navigate = useNavigate();
  const notify = useNotice();
  const path = query.get('path');
  const template = TEMPLATES.find((candidate) => candidate.id === query.get('template')) || TEMPLATES[TEMPLATES.length - 1];
  const { data: saved, setData: setSaved, error, reload } = useLoad<SavedPage | { none: true }>(
    async () => {
      if (path) return { data: ((await adminAPI.pages.getExisting(path)) as unknown as ApiResult<SavedPage | null>).data || { none: true } };
      return id ? adminAPI.pages.getById(id) : { data: { none: true } };
    },
    `${path || ''}${id || ''}`,
  );
  const { data: brands } = useLoad<{ _id: string; name: string }[]>(() => adminAPI.utilities.list('brands'));
  const { phones, pages } = useSitePages();
  const live = useLivePage(path);
  const [form, setForm] = useState<Form | null>(null);
  const [before, setBefore] = useState('');
  const [saving, setSaving] = useState<Status | ''>('');
  const [previewing, setPreviewing] = useState(false);
  const [resetting, setResetting] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);

  const page = saved && '_id' in saved ? saved : null;
  const pageName = pages.find((choice) => choice.path === path)?.name || path || '';

  // A new page starts from its template, once the brands have loaded and we know which one it means
  useEffect(() => {
    if (!saved) return;
    if ('_id' in saved) {
      const loaded = toForm(saved);
      setForm(loaded);
      setBefore(JSON.stringify(loaded));
    } else if (path) {
      setForm({ ...EMPTY });
      setBefore(JSON.stringify(EMPTY));
    } else if (brands) {
      const { name, slug, heading, intro, blocks, seo, content, faqs, links } = template;
      setForm({ ...EMPTY, name, slug, heading, intro, blocks, seo, content, faqs, links, template: template.id, brand: brands.find((brand) => brand.name === template.brand)?._id || '' });
      setBefore('');
    }
  }, [saved, path, brands, template]);

  const changed = form !== null && JSON.stringify(form) !== before;
  useUnsaved(changed && !saving);

  const brandName = useMemo(() => brands?.find(({ _id }) => _id === form?.brand)?.name, [brands, form?.brand]);
  const back = { to: `/panel/seo?tab=${path ? 'website' : 'landing'}`, label: path ? 'Website pages' : 'Landing pages' };
  const title = path ? `Edit ${pageName}` : page ? page.name || 'Edit page' : 'New landing page';

  if (!form) {
    return (
      <PanelPage title={title} back={back}>
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((current) => current && { ...current, [key]: value });
  const published = page?.status === 'published';

  const save = async (status: Status) => {
    if (!path && !form.name.trim()) {
      nameInput.current?.focus();
      return notify('Give the page a name first', 'error');
    }
    setSaving(status);
    const { slug, ...details } = form;
    try {
      const reply = (await (path
        ? adminAPI.pages.saveExisting({ ...details, path, name: pageName })
        : page
          ? adminAPI.pages.update(page._id, { ...details, path: slug || form.name, status })
          : adminAPI.pages.create({ ...details, path: slug || form.name, status }))) as unknown as ApiResult<SavedPage>;
      const next = reply.data as SavedPage;
      setSaved(next);
      notify(path || (published && status === 'published') ? 'Saved. The website is updated.' : status === 'published' ? 'Published. It’s on the website now.' : 'Saved as a draft');
      if (!path && !page) navigate(`/panel/seo/pages/${next._id}`, { replace: true });
    } catch (failure) {
      notify(errorText(failure), 'error');
    } finally {
      setSaving('');
    }
  };

  const reset = async () => {
    if (!page) return;
    try {
      await adminAPI.pages.remove(page._id);
      setSaved({ none: true });
      setResetting(false);
      notify('Back to the original');
    } catch (failure) {
      notify(errorText(failure), 'error');
    }
  };

  const button = (status: Status, label: string, style: string) => (
    <button type="button" disabled={saving !== ''} onClick={() => save(status)} className={`panel-btn ${style}`}>
      {saving === status && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
      {label}
    </button>
  );

  const saveButtons = (
    <>
      {!path && button('draft', published ? 'Take off the website' : 'Save draft', 'panel-btn-outline')}
      {button('published', path || published ? 'Save changes' : 'Publish', 'panel-btn-primary')}
    </>
  );

  const address = path || (published ? page?.path : '');
  const usualHeading = path ? (!page?.heading && live?.heading) || 'The page’s usual heading' : form.name;

  return (
    <PanelPage
      title={title}
      back={back}
      subtitle={
        <>
          <Badge tone={path ? (page ? 'green' : 'grey') : published ? 'green' : 'outline'}>{path ? (page ? 'Has your changes' : 'Original') : published ? 'On the website' : 'Draft'}</Badge>
          <span className="ml-2">{changed ? 'You have changes that aren’t saved' : page?.updatedAt ? `Saved ${shortDate(page.updatedAt)}` : ''}</span>
        </>
      }
      actions={
        <>
          {!path && (
            <button type="button" onClick={() => setPreviewing(true)} className="panel-btn panel-btn-outline">
              <Eye aria-hidden="true" className="h-4 w-4" /> Preview
            </button>
          )}
          {address && (
            <a href={address} target="_blank" rel="noopener" className="panel-btn panel-btn-outline">
              <ExternalLink aria-hidden="true" className="h-4 w-4" /> See it live
            </a>
          )}
          {path && page && (
            <button type="button" onClick={() => setResetting(true)} className="panel-btn panel-btn-outline">
              Back to the original
            </button>
          )}
          {saveButtons}
        </>
      }
    >
      <PageSuggestions pages={pages} />
      {!path && !page && template.warning && <p className="rounded-2xl border border-brand bg-brand-50 px-4 py-3 text-sm text-ink-1000">{template.warning}</p>}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr,360px] xl:items-start">
        <div className="min-w-0 space-y-6">
          <Card title={path ? 'Heading' : 'Top of the page'}>
            {!path && (
              <Field label="Page name" hint="Short. Used in the breadcrumb and in the website’s footer.">
                <input ref={nameInput} value={form.name} onChange={(event) => set('name', event.target.value)} maxLength={80} placeholder="Compare Phone Recycling Prices" className="panel-input w-full" />
              </Field>
            )}
            <Field label="H1 heading" optional hint={path ? 'Left empty, the page keeps its usual heading.' : 'The big heading. Left empty, the page name is used.'}>
              <input value={form.heading} onChange={(event) => set('heading', event.target.value)} maxLength={150} placeholder={usualHeading} className="panel-input w-full text-lg font-semibold" />
            </Field>
            {!path && (
              <Field label="Introduction" optional hint="One or two sentences under the heading.">
                <textarea value={form.intro} onChange={(event) => set('intro', event.target.value)} rows={3} maxLength={600} className="panel-input w-full" />
              </Field>
            )}
          </Card>

          {!path && (
            <Card title="Sections" hint="These fill themselves in with today’s phones, prices and reviews.">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {BLOCKS.map(({ id: block, label, about }) => (
                  <label key={block} className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink-200 p-3 text-sm hover:border-brand">
                    <input
                      type="checkbox"
                      checked={form.blocks.includes(block)}
                      onChange={(event) => set('blocks', event.target.checked ? [...form.blocks, block] : form.blocks.filter((other) => other !== block))}
                      className="mt-0.5 h-4 w-4 accent-brand"
                    />
                    <span>
                      <span className="font-semibold text-ink-1000">{label}</span>
                      <span className="block text-ink-600">{about}</span>
                    </span>
                  </label>
                ))}
              </div>
              <Field label="Phones to show">
                <select value={form.brand} onChange={(event) => set('brand', event.target.value)} className="panel-input w-full">
                  <option value="">A mix of every brand, best paid first</option>
                  {brands?.map((brand) => (
                    <option key={brand._id} value={brand._id}>
                      Every {brand.name} phone
                    </option>
                  ))}
                </select>
              </Field>
              <div>
                <p className="mb-1.5 text-sm font-medium text-ink-800">
                  Or choose them yourself <span className="font-normal text-ink-500">(optional)</span>
                </p>
                <PhonePicker phones={phones || []} value={form.phones} onChange={(ids) => set('phones', ids)} label="Choose phones to show" />
              </div>
            </Card>
          )}

          <section>
            <h2 className="mb-1 text-lg font-bold text-ink-1000">Page content</h2>
            <p className="mb-3 text-sm text-ink-600">{path ? 'Extra text, added near the end of the page. The page keeps everything it already has.' : 'Your own text, shown under the sections.'}</p>
            <ArticleEditor key={`${page?._id || path || template.id}`} initial={form.content} onChange={(html) => set('content', html)} pages={pages} folder="pages" />
          </section>

          <FaqsCard value={form.faqs} onChange={(faqs) => set('faqs', faqs)} />
          <LinksCard value={form.links} onChange={(links) => set('links', links)} pages={pages} />
          <div className="hidden justify-end gap-2 xl:flex">{saveButtons}</div>
        </div>

        <div className="space-y-6">
          <SeoCard
            value={form.seo}
            onChange={(seo) => set('seo', seo)}
            folder="/"
            path={path || undefined}
            slug={
              path
                ? undefined
                : {
                    value: form.slug,
                    usual: form.name,
                    onChange: (slug) => set('slug', slug),
                    hint: page?.publishedAt && slugify(form.slug) !== page.path.slice(1) ? `${page.path} will send people to the new address.` : undefined,
                  }
            }
            usual={
              path
                ? {
                    title: (!page?.seo?.title && live?.title) || pageName,
                    description: (!page?.seo?.description && live?.description) || 'The page’s usual description.',
                  }
                : { title: `${form.heading || form.name || 'Your heading'} | Recycle My Device`, description: form.intro || 'Your introduction shows here.' }
            }
          />
          <Card title="Picture" hint={path ? 'Shown beside your extra text, and when the page is shared.' : 'Shown at the top, and when the page is shared.'}>
            <ImagePicker value={form.image} onChange={(url) => set('image', url)} folder="pages" shape="aspect-video" />
            {form.image && (
              <Field label="Alt text" hint="What the picture shows. Google and people who can’t see it read this.">
                <input value={form.imageAlt} onChange={(event) => set('imageAlt', event.target.value)} maxLength={200} className="panel-input w-full" />
              </Field>
            )}
          </Card>
        </div>
      </div>

      <div className="flex justify-end gap-2 xl:hidden">{saveButtons}</div>

      {previewing && <Preview form={form} brand={brandName} onClose={() => setPreviewing(false)} />}
      {resetting && (
        <ConfirmModal title="Go back to the original page?" confirmLabel="Go back" danger onClose={() => setResetting(false)} onConfirm={reset}>
          Your heading, text, questions, links and SEO details for {pageName} are removed.
        </ConfirmModal>
      )}
    </PanelPage>
  );
}
