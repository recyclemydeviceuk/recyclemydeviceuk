import { CheckCircle2, Circle, ExternalLink, Eye, Loader2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ARTICLE_STYLE } from '../../components/articleStyle';
import ArticleEditor from '../../components/panel/ArticleEditor';
import Badge from '../../components/panel/Badge';
import Field from '../../components/panel/Field';
import ImagePicker from '../../components/panel/ImagePicker';
import Loading from '../../components/panel/Loading';
import Modal from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import { Card, FaqsCard, PAGE_LIST, PageSuggestions } from '../../components/panel/page/Cards';
import PhonePicker from '../../components/panel/page/PhonePicker';
import { GooglePreview, IndexSwitch } from '../../components/panel/page/SeoCard';
import PanelPage from '../../components/panel/PanelPage';
import type { Faq } from '../../components/FaqList';
import { useLoad } from '../../hooks/useLoad';
import { useSitePages } from '../../hooks/useSitePages';
import { useUnsaved } from '../../hooks/useUnsaved';
import { adminAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { ArticleDraft, checkArticle, toSlug } from '../../utils/articleChecks';
import { errorText, shortDate } from '../../utils/format';
import { ARTICLE_STATUSES, ArticleStatus } from './ContentManagement';

const SITE = 'recyclemydevice.co.uk';

interface Article extends ArticleDraft {
  category: string;
  tags: string[];
  author: string;
  status: ArticleStatus;
  featured: boolean;
  canonical: string;
  noindex: boolean;
  phones: string[];
  faqs: Faq[];
}

interface SavedArticle extends Partial<Article> {
  _id: string;
  publishedAt?: string;
  updatedAt?: string;
}

const EMPTY: Article = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  image: '',
  imageAlt: '',
  metaTitle: '',
  metaDescription: '',
  focusKeyword: '',
  category: '',
  tags: [],
  author: '',
  status: 'draft',
  featured: false,
  canonical: '',
  noindex: false,
  phones: [],
  faqs: [],
};

const toForm = (saved: SavedArticle): Article =>
  Object.fromEntries(Object.entries(EMPTY).map(([key, empty]) => [key, saved[key as keyof Article] ?? empty])) as unknown as Article;

/** Writes a new article, or changes one that is already there. */
export default function BlogEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const notify = useNotice();
  const { data: saved, setData: setSaved, error, reload } = useLoad<SavedArticle>(() => (id ? adminAPI.blogs.getById(id) : Promise.resolve({})), id);
  const { data: categories } = useLoad<{ _id: string; name: string }[]>(() => adminAPI.utilities.list('blog-categories'));
  const { phones, pages } = useSitePages();
  const [form, setForm] = useState(EMPTY);
  const [before, setBefore] = useState(EMPTY);
  const [opened, setOpened] = useState(!id);
  const [tag, setTag] = useState('');
  const [saving, setSaving] = useState<ArticleStatus | ''>('');
  const [previewing, setPreviewing] = useState(false);
  const titleInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!saved) return;
    const loaded = toForm(saved);
    setForm(loaded);
    setBefore(loaded);
    setOpened(true);
  }, [saved]);

  const changed = JSON.stringify(form) !== JSON.stringify(before);
  useUnsaved(changed);

  const checks = useMemo(() => checkArticle(form), [form]);
  const passed = checks.filter(({ ok }) => ok).length;
  const live = Boolean(saved?.publishedAt);

  const set = <K extends keyof Article>(key: K, value: Article[K]) => setForm((current) => ({ ...current, [key]: value }));
  const text = (key: 'title' | 'excerpt' | 'imageAlt' | 'metaTitle' | 'metaDescription' | 'focusKeyword' | 'author' | 'canonical') => ({
    value: form[key],
    onChange: (event: { target: { value: string } }) => set(key, event.target.value),
    className: 'panel-input w-full',
  });

  const addTag = () => {
    const name = tag.trim().replace(/^#/, '').replace(/,$/, '').trim();
    if (name && !form.tags.some((other) => other.toLowerCase() === name.toLowerCase())) set('tags', [...form.tags, name]);
    setTag('');
  };

  const save = async (status: ArticleStatus) => {
    if (!form.title.trim()) {
      titleInput.current?.focus();
      return notify('Give the article a title first', 'error');
    }
    if (!form.content) return notify('Write something in the article first', 'error');
    if (!form.category) return notify('Choose a category first', 'error');

    setSaving(status);
    const details = { ...form, title: form.title.trim(), slug: toSlug(form.slug || form.title), status };
    try {
      const response = (await (id ? adminAPI.blogs.update(id, details) : adminAPI.blogs.create(details))) as unknown as ApiResult<SavedArticle>;
      const article = response.data as SavedArticle;
      const wasLive = form.status === 'published' && live;
      notify(status === 'published' ? (wasLive ? 'Saved. The website is updated.' : 'Published. It’s on the website now.') : ARTICLE_STATUSES[status].saved);
      setBefore(toForm(article));
      setForm(toForm(article));
      if (id) setSaved(article);
      else navigate(`/panel/blog/edit/${article._id}`, { replace: true });
    } catch (failure) {
      notify(errorText(failure), 'error');
    } finally {
      setSaving('');
    }
  };

  const back = { to: '/panel/content', label: 'All content' };
  if (!opened) {
    return (
      <PanelPage title="Edit article" back={back}>
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }

  const published = form.status === 'published';
  const button = (status: ArticleStatus, label: string, style: string) => (
    <button type="button" disabled={saving !== ''} onClick={() => save(status)} className={`panel-btn ${style}`}>
      {saving === status && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
      {label}
    </button>
  );

  return (
    <PanelPage
      title={id ? 'Edit article' : 'Write an article'}
      subtitle={
        <>
          <Badge tone={ARTICLE_STATUSES[form.status].tone}>{ARTICLE_STATUSES[form.status].label}</Badge>
          <span className="ml-2">{changed ? 'You have changes that aren’t saved' : saved?.updatedAt ? `Saved ${shortDate(saved.updatedAt)}` : ''}</span>
        </>
      }
      back={back}
      actions={
        <>
          <button type="button" onClick={() => setPreviewing(true)} className="panel-btn panel-btn-outline">
            <Eye aria-hidden="true" className="h-4 w-4" /> Preview
          </button>
          {published && saved?.slug && (
            <a href={`/blog/${saved.slug}`} target="_blank" rel="noopener" className="panel-btn panel-btn-outline">
              <ExternalLink aria-hidden="true" className="h-4 w-4" /> See it live
            </a>
          )}
          {published ? button('draft', 'Take off the website', 'panel-btn-outline') : button('draft', 'Save draft', 'panel-btn-outline')}
          {button('published', published ? 'Save changes' : 'Publish', 'panel-btn-primary')}
        </>
      }
    >
      <PageSuggestions pages={pages} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr,360px] xl:items-start">
        <div className="min-w-0 space-y-6">
          <section className="card space-y-4 p-5 sm:p-6">
            <Field label="Title">
              <input ref={titleInput} {...text('title')} maxLength={150} placeholder="How to get the best price for your iPhone" className="panel-input w-full text-lg font-semibold" />
            </Field>
            <Field label="Short summary" optional hint="Shown under the title on the Blog page. Left empty, the start of the article is used.">
              <textarea {...text('excerpt')} rows={2} maxLength={300} />
            </Field>
          </section>

          <ArticleEditor key={saved?._id || 'new'} initial={form.content} onChange={(html) => set('content', html)} pages={pages} />

          <FaqsCard value={form.faqs} onChange={(faqs) => set('faqs', faqs)} hint="Optional. Shown after the article, and sent to Google as FAQ schema." />
          <Card title="Phones to link to" hint="Shown under the article with today’s prices. Left empty, the phones it mentions are used.">
            <PhonePicker phones={phones || []} value={form.phones} onChange={(ids) => set('phones', ids)} label="Choose phones to link to" max={8} />
          </Card>
        </div>

        <div className="space-y-6">
          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-ink-1000">Ready for Google</h2>
              <Badge tone={passed === checks.length ? 'green' : 'outline'}>
                {passed} of {checks.length}
              </Badge>
            </div>
            <div className="mt-4 space-y-4">
              <Field label="Main keyword" hint="The search you want this article to show up for.">
                <input {...text('focusKeyword')} maxLength={80} placeholder="sell my iphone" />
              </Field>
              <Field label="SEO title" optional hint={`${(form.metaTitle || form.title).length} of 60 characters. Left empty, the title is used.`}>
                <input {...text('metaTitle')} maxLength={120} placeholder={form.title} />
              </Field>
              <Field label="Meta description" optional hint={`${(form.metaDescription || form.excerpt).length} of 160 characters. Left empty, the summary is used.`}>
                <textarea {...text('metaDescription')} rows={3} maxLength={320} />
              </Field>
              <Field
                label="URL slug"
                hint={
                  live && saved?.slug && toSlug(form.slug) !== saved.slug
                    ? `/blog/${saved.slug} will send people to the new address.`
                    : `${SITE}/blog/${toSlug(form.slug || form.title) || 'your-title'}`
                }
              >
                <input
                  value={form.slug}
                  onChange={(event) => set('slug', event.target.value)}
                  onBlur={() => set('slug', toSlug(form.slug))}
                  maxLength={100}
                  placeholder={toSlug(form.title)}
                  className="panel-input w-full"
                />
              </Field>
              <GooglePreview
                address={`/blog/${toSlug(form.slug || form.title) || 'your-title'}`}
                title={form.metaTitle || form.title || 'Your title'}
                description={form.metaDescription || form.excerpt || 'Your description shows here.'}
              />
              <IndexSwitch noindex={form.noindex} onChange={(noindex) => set('noindex', noindex)} />
              <Field label="Canonical URL" optional hint="Leave this empty. Only fill it in when another page says the same thing and should get the credit.">
                <input {...text('canonical')} list={PAGE_LIST} maxLength={300} />
              </Field>
              <ul className="space-y-2.5">
                {checks.map(({ ok, text: line }) => (
                  <li key={line} className="flex gap-2.5 text-sm">
                    {ok ? <CheckCircle2 aria-label="Done" className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" /> : <Circle aria-label="To do" className="mt-0.5 h-4 w-4 flex-shrink-0 text-ink-400" />}
                    <span className={ok ? 'text-ink-600' : 'font-medium text-ink-1000'}>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="card space-y-4 p-5 sm:p-6">
            <h2 className="text-lg font-bold text-ink-1000">Main picture</h2>
            <ImagePicker value={form.image} onChange={(url) => set('image', url)} folder="blog" shape="aspect-video" />
            {form.image && (
              <Field label="What does it show?" hint="Google and people who can’t see the picture read this.">
                <input {...text('imageAlt')} maxLength={200} />
              </Field>
            )}
          </section>

          <section className="card space-y-4 p-5 sm:p-6">
            <h2 className="text-lg font-bold text-ink-1000">Details</h2>
            <Field
              label="Category"
              hint={
                <>
                  Add or rename categories in{' '}
                  <Link to="/panel/utilities" target="_blank" className="panel-link">
                    Utilities
                  </Link>
                  .
                </>
              }
            >
              <select value={form.category} onChange={(event) => set('category', event.target.value)} className="panel-input w-full">
                <option value="">Choose a category</option>
                {form.category && !categories?.some(({ name }) => name === form.category) && <option value={form.category}>{form.category}</option>}
                {categories?.map(({ _id, name }) => (
                  <option key={_id} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Author" optional>
              <input {...text('author')} maxLength={80} placeholder="Recycle My Device Team" />
            </Field>
            <div>
              <Field label="Tags" optional hint="Press Enter after each one.">
                <input
                  value={tag}
                  onChange={(event) => setTag(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key !== 'Enter' && event.key !== ',') return;
                    event.preventDefault();
                    addTag();
                  }}
                  onBlur={addTag}
                  maxLength={40}
                  className="panel-input w-full"
                />
              </Field>
              {form.tags.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {form.tags.map((name) => (
                    <li key={name}>
                      <button
                        type="button"
                        onClick={() => set('tags', form.tags.filter((other) => other !== name))}
                        aria-label={`Remove the tag ${name}`}
                        className="rounded-full bg-ink-100 px-3 py-1 text-xs font-semibold text-ink-700 hover:bg-red-50 hover:text-red-700"
                      >
                        {name} ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <label className="flex cursor-pointer items-center gap-3 text-sm text-ink-800">
              <input type="checkbox" checked={form.featured} onChange={(event) => set('featured', event.target.checked)} className="h-4 w-4 accent-brand" />
              Show it first on the Blog page
            </label>
          </section>
        </div>
      </div>

      {previewing && (
        <Modal title="Preview" wide onClose={() => setPreviewing(false)}>
          {form.category && <span className="tag bg-brand-100">{form.category}</span>}
          <h1 className="mt-3 break-words text-3xl font-bold leading-tight tracking-tight text-ink-1000">{form.title || 'No title yet'}</h1>
          {form.image && <img src={form.image} alt={form.imageAlt} className="mt-6 aspect-video w-full rounded-2xl object-cover" />}
          <div className={`mt-6 ${ARTICLE_STYLE}`} dangerouslySetInnerHTML={{ __html: form.content || '<p>Nothing written yet.</p>' }} />
        </Modal>
      )}
    </PanelPage>
  );
}
