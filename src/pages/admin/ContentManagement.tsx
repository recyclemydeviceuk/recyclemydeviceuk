import { ChevronDown, ChevronUp, Loader2, Plus } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import Badge, { Tone } from '../../components/panel/Badge';
import DataTable, { Column } from '../../components/panel/DataTable';
import Field from '../../components/panel/Field';
import Loading from '../../components/panel/Loading';
import Modal, { ConfirmModal } from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import SearchBox from '../../components/panel/SearchBox';
import StatCard from '../../components/panel/StatCard';
import Tabs from '../../components/panel/Tabs';
import Pagination from '../../components/Pagination';
import { useLoad } from '../../hooks/useLoad';
import { usePagedList } from '../../hooks/usePagedList';
import { adminAPI } from '../../services/api';
import { errorText, shortDate } from '../../utils/format';

export type ArticleStatus = 'draft' | 'published' | 'archived';

/** `saved` is the message after an article is saved with this status. */
export const ARTICLE_STATUSES: Record<ArticleStatus, { label: string; tone: Tone; saved: string }> = {
  draft: { label: 'Draft', tone: 'outline', saved: 'Draft saved. It isn’t on the website.' },
  published: { label: 'On the website', tone: 'green', saved: 'Published' },
  archived: { label: 'Archived', tone: 'grey', saved: 'Archived' },
};

interface ArticleRow {
  _id: string;
  title: string;
  slug: string;
  category: string;
  status: ArticleStatus;
  views: number;
  publishedAt?: string;
  createdAt: string;
}

interface Category {
  _id: string;
  name: string;
}

function Articles() {
  const notify = useNotice();
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const list = usePagedList<ArticleRow>({ load: adminAPI.blogs.getAll, filters: { status, category } });
  const { data: categories } = useLoad<Category[]>(() => adminAPI.utilities.list('blog-categories'));
  const [deleting, setDeleting] = useState<ArticleRow | null>(null);
  const [busy, setBusy] = useState(false);
  const stats = (list.body as { stats?: { total: number; published: number; draft: number } } | null)?.stats;

  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await work();
      notify(done);
      setDeleting(null);
      await list.reload();
    } catch (error) {
      notify(errorText(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<ArticleRow>[] = [
    {
      heading: 'Article',
      render: (row) => (
        <>
          <Link to={`/panel/blog/edit/${row._id}`} className="panel-link">
            {row.title}
          </Link>
          <span className="block break-all text-xs text-ink-500">/blog/{row.slug}</span>
        </>
      ),
    },
    { heading: 'Category', render: (row) => row.category },
    { heading: 'Status', render: (row) => <Badge tone={ARTICLE_STATUSES[row.status]?.tone}>{ARTICLE_STATUSES[row.status]?.label}</Badge> },
    { heading: 'Published', render: (row) => shortDate(row.publishedAt) || 'Not yet', className: 'whitespace-nowrap' },
    { heading: 'Views', render: (row) => row.views, right: true },
    {
      heading: 'Actions',
      render: (row) => (
        <span className="flex gap-3 whitespace-nowrap">
          <Link to={`/panel/blog/edit/${row._id}`} className="panel-link">
            Edit
          </Link>
          {row.status === 'published' && (
            <a href={`/blog/${row.slug}`} target="_blank" rel="noopener" className="font-semibold text-ink-600 hover:text-ink-1000">
              View
            </a>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              row.status === 'published'
                ? run(() => adminAPI.blogs.update(row._id, { status: 'draft' }), 'It’s off the website and saved as a draft')
                : run(() => adminAPI.blogs.update(row._id, { status: 'published' }), 'Published. It’s on the website now.')
            }
            className="font-semibold text-ink-600 hover:text-ink-1000"
          >
            {row.status === 'published' ? 'Unpublish' : 'Publish'}
          </button>
          <button type="button" onClick={() => setDeleting(row)} className="font-semibold text-ink-600 hover:text-red-600">
            Delete
          </button>
        </span>
      ),
    },
  ];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Articles" value={stats?.total ?? '…'} />
        <StatCard label="On the website" value={stats?.published ?? '…'} />
        <StatCard label="Drafts" value={stats?.draft ?? '…'} />
      </div>
      <div className="flex flex-wrap gap-3">
        <SearchBox value={list.search} onChange={list.setSearch} placeholder="Search articles" />
        <select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)} className="panel-input pr-8">
          <option value="all">Every status</option>
          {Object.entries(ARTICLE_STATUSES).map(([name, { label }]) => (
            <option key={name} value={name}>
              {label}
            </option>
          ))}
        </select>
        <select aria-label="Category" value={category} onChange={(event) => setCategory(event.target.value)} className="panel-input pr-8">
          <option value="all">Every category</option>
          {categories?.map(({ _id, name }) => (
            <option key={_id} value={name}>
              {name}
            </option>
          ))}
        </select>
        <Link to="/panel/blog/add" className="panel-btn panel-btn-primary">
          <Plus aria-hidden="true" className="h-4 w-4" /> Write an article
        </Link>
      </div>
      <DataTable
        columns={columns}
        rows={list.items}
        rowKey={(row) => row._id}
        loading={list.loading}
        error={list.error}
        onRetry={list.reload}
        empty={list.search || status !== 'all' || category !== 'all' ? 'No articles match.' : 'No articles yet. Press “Write an article” to start.'}
      />
      <Pagination currentPage={list.page} totalPages={list.pages} totalItems={list.total} itemsPerPage={list.pageSize} onPageChange={list.setPage} />

      {deleting && (
        <ConfirmModal
          title="Delete this article?"
          confirmLabel="Delete article"
          danger
          busy={busy}
          onClose={() => setDeleting(null)}
          onConfirm={() => run(() => adminAPI.blogs.delete(deleting._id), 'Article deleted')}
        >
          “{deleting.title}” is removed for good, and links to it stop working. Unpublish it instead to keep it as a draft.
        </ConfirmModal>
      )}
    </>
  );
}

interface FaqRow {
  _id: string;
  question: string;
  answer: string;
  category: string;
  status: 'active' | 'inactive';
}

function FaqForm({ faq, categories, onClose, onSaved }: { faq?: FaqRow; categories: Category[]; onClose: () => void; onSaved: () => void }) {
  const notify = useNotice();
  const [question, setQuestion] = useState(faq?.question || '');
  const [answer, setAnswer] = useState(faq?.answer || '');
  const [category, setCategory] = useState(faq?.category || categories[0]?.name || '');
  const [shown, setShown] = useState(faq?.status !== 'inactive');
  const [saving, setSaving] = useState(false);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const details = { question: question.trim(), answer: answer.trim(), category, status: shown ? 'active' : 'inactive' };
    try {
      await (faq ? adminAPI.faqs.update(faq._id, details) : adminAPI.faqs.create(details));
      notify('Question saved');
      onSaved();
    } catch (error) {
      notify(errorText(error), 'error');
      setSaving(false);
    }
  };

  return (
    <Modal
      title={faq ? 'Edit question' : 'Add a question'}
      wide
      onClose={onClose}
      footer={
        <button type="submit" form="faq" disabled={saving} className="panel-btn panel-btn-primary">
          {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
          Save question
        </button>
      }
    >
      <form id="faq" onSubmit={save} className="space-y-4">
        <Field label="Question">
          <input data-first value={question} onChange={(event) => setQuestion(event.target.value)} required maxLength={200} className="panel-input w-full" />
        </Field>
        <Field label="Answer">
          <textarea value={answer} onChange={(event) => setAnswer(event.target.value)} required rows={6} maxLength={3000} className="panel-input w-full" />
        </Field>
        <Field label="Category">
          <select value={category} onChange={(event) => setCategory(event.target.value)} required className="panel-input w-full">
            {category && !categories.some(({ name }) => name === category) && <option value={category}>{category}</option>}
            {categories.map(({ _id, name }) => (
              <option key={_id} value={name}>
                {name}
              </option>
            ))}
          </select>
        </Field>
        <label className="flex cursor-pointer items-center gap-3 text-sm text-ink-800">
          <input type="checkbox" checked={shown} onChange={(event) => setShown(event.target.checked)} className="h-4 w-4 accent-brand" />
          Show it on the FAQs page
        </label>
      </form>
    </Modal>
  );
}

function Faqs() {
  const notify = useNotice();
  const { data: faqs, setData: setFaqs, error, reload } = useLoad<FaqRow[]>(() => adminAPI.faqs.getAll());
  const { data: categories } = useLoad<Category[]>(() => adminAPI.utilities.list('faq-categories'));
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<FaqRow | 'new' | null>(null);
  const [deleting, setDeleting] = useState<FaqRow | null>(null);
  const [busy, setBusy] = useState(false);

  if (!faqs) return <Loading error={error} onRetry={reload} />;

  const words = search.trim().toLowerCase();
  const matches = faqs.filter(({ question, answer }) => `${question} ${answer}`.toLowerCase().includes(words));
  const groups = [...new Set(matches.map(({ category }) => category))].map((category) => ({
    category,
    rows: matches.filter((faq) => faq.category === category),
  }));

  /** Swaps a question with the one before or after it in its category. */
  const move = async (faq: FaqRow, other: FaqRow) => {
    const next = faqs.map((row) => (row === faq ? other : row === other ? faq : row));
    setFaqs(next);
    try {
      await adminAPI.faqs.reorder(next.map(({ _id }) => _id));
    } catch (failure) {
      notify(errorText(failure), 'error');
      reload();
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await adminAPI.faqs.delete(deleting._id);
      notify('Question deleted');
      setDeleting(null);
      await reload();
    } catch (failure) {
      notify(errorText(failure), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <SearchBox value={search} onChange={setSearch} placeholder="Search questions" />
        <button type="button" onClick={() => setEditing('new')} className="panel-btn panel-btn-primary">
          <Plus aria-hidden="true" className="h-4 w-4" /> Add a question
        </button>
      </div>
      {groups.length === 0 && <p className="card px-6 py-14 text-center text-ink-600">{search ? 'No questions match.' : 'No questions yet.'}</p>}
      {groups.map(({ category, rows }) => (
        <section key={category}>
          <h2 className="mb-3 text-lg font-bold text-ink-1000">{category}</h2>
          <ul className="card divide-y divide-ink-200">
            {rows.map((faq, index) => (
              <li key={faq._id} className="flex gap-3 p-4 sm:px-5">
                {!words && (
                  <span className="flex flex-col">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => move(faq, rows[index - 1])}
                      aria-label={`Move “${faq.question}” up`}
                      className="rounded p-0.5 text-ink-600 hover:bg-ink-100 disabled:opacity-30"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === rows.length - 1}
                      onClick={() => move(faq, rows[index + 1])}
                      aria-label={`Move “${faq.question}” down`}
                      className="rounded p-0.5 text-ink-600 hover:bg-ink-100 disabled:opacity-30"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink-1000">
                    {faq.question} {faq.status === 'inactive' && <Badge>Hidden</Badge>}
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-600">{faq.answer}</p>
                </div>
                <div className="flex flex-shrink-0 flex-col items-end gap-1 text-sm sm:flex-row sm:gap-3">
                  <button type="button" onClick={() => setEditing(faq)} className="panel-link">
                    Edit
                  </button>
                  <button type="button" onClick={() => setDeleting(faq)} className="font-semibold text-ink-600 hover:text-red-600">
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {editing && (
        <FaqForm
          faq={editing === 'new' ? undefined : editing}
          categories={categories || []}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
      {deleting && (
        <ConfirmModal title="Delete this question?" confirmLabel="Delete question" danger busy={busy} onClose={() => setDeleting(null)} onConfirm={remove}>
          “{deleting.question}” is removed for good. Edit it and untick “Show it on the FAQs page” to hide it instead.
        </ConfirmModal>
      )}
    </>
  );
}

export default function ContentManagement() {
  const [tab, setTab] = useState<'articles' | 'faqs'>('articles');
  return (
    <PanelPage title="Content" subtitle="Blog articles and the questions on the FAQs page">
      <Tabs
        label="Content"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'articles', label: 'Blog articles' },
          { id: 'faqs', label: 'FAQs' },
        ]}
      />
      {tab === 'articles' ? <Articles /> : <Faqs />}
    </PanelPage>
  );
}
