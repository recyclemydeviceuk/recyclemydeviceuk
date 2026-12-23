import { Copy, ExternalLink, Plus } from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Badge from '../../components/panel/Badge';
import DataTable, { Column } from '../../components/panel/DataTable';
import Modal, { ConfirmModal } from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import SearchBox from '../../components/panel/SearchBox';
import Tabs from '../../components/panel/Tabs';
import Pagination from '../../components/Pagination';
import { useLoad } from '../../hooks/useLoad';
import { usePagedList } from '../../hooks/usePagedList';
import { useSitePages } from '../../hooks/useSitePages';
import { PhoneDetails, SeoFields } from '../../seo/managed';
import { phonePath } from '../../seo/phones';
import { adminAPI } from '../../services/api';
import { errorText, shortDate, titleCase } from '../../utils/format';
import { DEVICE_STATUSES } from './Devices';
import { SavedPage } from './PageEditor';
import { TEMPLATES } from './pageTemplates';

const SITE = 'https://www.recyclemydevice.co.uk';
const PLAIN_LINK = 'font-semibold text-ink-600 hover:text-ink-1000';

const matcher = (search: string) => {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return (text: string) => words.every((word) => text.toLowerCase().includes(word));
};

const GoogleBadge = ({ seo }: { seo?: SeoFields }) => (seo?.noindex ? <Badge tone="outline">Noindex</Badge> : <Badge tone="green">Index</Badge>);

/** The page's own title, or a note that the website writes it. */
const TitleCell = ({ seo }: { seo?: SeoFields }) => (seo?.title ? <span className="block max-w-xs">{seo.title}</span> : <span className="text-ink-500">Automatic</span>);

function NameCell({ to, name, path }: { to: string; name: ReactNode; path: string }) {
  return (
    <>
      <Link to={to} className="panel-link">
        {name}
      </Link>
      <span className="block min-w-40 break-all text-xs text-ink-500">{path}</span>
    </>
  );
}

function Actions({ edit, path, children }: { edit: string; path?: string; children?: ReactNode }) {
  return (
    <span className="flex gap-3 whitespace-nowrap">
      <Link to={edit} className="panel-link">
        Edit
      </Link>
      {path && (
        <a href={path} target="_blank" rel="noopener" className={PLAIN_LINK}>
          View
        </a>
      )}
      {children}
    </span>
  );
}

// ---------------------------------------------------------------- Phones

interface PhoneRow extends PhoneDetails {
  _id: string;
  name: string;
  slug?: string;
  status: string;
  brand?: { name: string } | null;
}

function Phones() {
  const [brand, setBrand] = useState('all');
  const list = usePagedList<PhoneRow>({ load: adminAPI.devices.getAll, filters: { brand } });
  const { data: brands } = useLoad<{ _id: string; name: string }[]>(() => adminAPI.utilities.list('brands'));
  const editPath = (row: PhoneRow) => `/panel/devices/edit/${row._id}?from=seo`;

  const columns: Column<PhoneRow>[] = [
    { heading: 'Page', render: (row) => <NameCell to={editPath(row)} name={`Sell ${row.name}`} path={phonePath(row)} /> },
    { heading: 'SEO title', render: (row) => <TitleCell seo={row.seo} /> },
    {
      heading: 'Added to the page',
      render: (row) => {
        const parts = [
          (row.content || row.description) && 'Text',
          row.specs?.length && 'Specs',
          row.faqs?.length && 'FAQs',
          row.gallery?.length && 'Pictures',
          row.links?.length && 'Links',
        ].filter(Boolean);
        return parts.length > 0 ? parts.join(', ') : <span className="text-ink-500">Nothing yet</span>;
      },
    },
    { heading: 'Google', render: (row) => <GoogleBadge seo={row.seo} /> },
    { heading: 'Status', render: (row) => <Badge tone={DEVICE_STATUSES[row.status]?.tone}>{DEVICE_STATUSES[row.status]?.label || row.status}</Badge> },
    { heading: 'Actions', render: (row) => <Actions edit={editPath(row)} path={row.status === 'active' ? phonePath(row) : undefined} /> },
  ];

  return (
    <>
      <p className="text-sm text-ink-600">
        Every phone has its own page. Add a phone and its page is on the website straight away, with links from similar phones, its breadcrumb, schema and a place in the sitemap.
      </p>
      <div className="flex flex-wrap gap-3">
        <SearchBox value={list.search} onChange={list.setSearch} placeholder="Search phone pages" />
        <select aria-label="Brand" value={brand} onChange={(event) => setBrand(event.target.value)} className="panel-input pr-8">
          <option value="all">Every brand</option>
          {brands?.map((option) => (
            <option key={option._id} value={option._id}>
              {option.name}
            </option>
          ))}
        </select>
        <Link to="/panel/devices/add?from=seo" className="panel-btn panel-btn-primary">
          <Plus aria-hidden="true" className="h-4 w-4" /> New phone page
        </Link>
      </div>
      <DataTable columns={columns} rows={list.items} rowKey={(row) => row._id} loading={list.loading} error={list.error} onRetry={list.reload} empty="No phones match." />
      <Pagination currentPage={list.page} totalPages={list.pages} totalItems={list.total} itemsPerPage={list.pageSize} onPageChange={list.setPage} />
    </>
  );
}

// ---------------------------------------------------------------- Landing pages

function LandingPages() {
  const notify = useNotice();
  const { data: pages, error, reload } = useLoad<SavedPage[]>(() => adminAPI.pages.list({ kind: 'landing' }));
  const [search, setSearch] = useState('');
  const [choosing, setChoosing] = useState(false);
  const [deleting, setDeleting] = useState<SavedPage | null>(null);
  const [busy, setBusy] = useState(false);
  const matches = matcher(search);
  const editPath = (row: SavedPage) => `/panel/seo/pages/${row._id}`;

  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await work();
      notify(done);
      setDeleting(null);
      await reload();
    } catch (failure) {
      notify(errorText(failure), 'error');
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<SavedPage>[] = [
    { heading: 'Page', render: (row) => <NameCell to={editPath(row)} name={row.name} path={row.path} /> },
    { heading: 'SEO title', render: (row) => <TitleCell seo={row.seo} /> },
    { heading: 'Google', render: (row) => <GoogleBadge seo={row.seo} /> },
    { heading: 'Status', render: (row) => <Badge tone={row.status === 'published' ? 'green' : 'outline'}>{row.status === 'published' ? 'On the website' : 'Draft'}</Badge> },
    { heading: 'Changed', render: (row) => shortDate(row.updatedAt), className: 'whitespace-nowrap' },
    {
      heading: 'Actions',
      render: (row) => (
        <Actions edit={editPath(row)} path={row.status === 'published' ? row.path : undefined}>
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              row.status === 'published'
                ? run(() => adminAPI.pages.update(row._id, { status: 'draft' }), 'It’s off the website and saved as a draft')
                : run(() => adminAPI.pages.update(row._id, { status: 'published' }), 'Published. It’s on the website now.')
            }
            className={PLAIN_LINK}
          >
            {row.status === 'published' ? 'Unpublish' : 'Publish'}
          </button>
          <button type="button" onClick={() => setDeleting(row)} className="font-semibold text-ink-600 hover:text-red-600">
            Delete
          </button>
        </Actions>
      ),
    },
  ];

  return (
    <>
      <p className="text-sm text-ink-600">Pages for a search people make, such as “compare phone recycling prices”. Start from a template and change anything you like. Published pages are linked from the footer.</p>
      <div className="flex flex-wrap gap-3">
        <SearchBox value={search} onChange={setSearch} placeholder="Search landing pages" />
        <button type="button" onClick={() => setChoosing(true)} className="panel-btn panel-btn-primary">
          <Plus aria-hidden="true" className="h-4 w-4" /> New landing page
        </button>
      </div>
      <DataTable
        columns={columns}
        rows={(pages || []).filter(({ name, path }) => matches(`${name} ${path}`))}
        rowKey={(row) => row._id}
        loading={!pages && !error}
        error={error}
        onRetry={reload}
        empty={search ? 'No pages match.' : 'No landing pages yet. Press “New landing page” to start from a template.'}
      />

      {choosing && (
        <Modal title="Choose a template" wide onClose={() => setChoosing(false)}>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {TEMPLATES.map(({ id, name, about }) => (
              <li key={id}>
                <Link to={`/panel/seo/pages/add?template=${id}`} className="block h-full rounded-2xl border border-ink-200 p-4 transition-colors hover:border-brand hover:bg-brand-50">
                  <span className="block font-semibold text-ink-1000">{name || 'Blank page'}</span>
                  <span className="mt-1 block text-sm text-ink-600">{about}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Modal>
      )}
      {deleting && (
        <ConfirmModal title="Delete this page?" confirmLabel="Delete page" danger busy={busy} onClose={() => setDeleting(null)} onConfirm={() => run(() => adminAPI.pages.remove(deleting._id), 'Page deleted')}>
          “{deleting.name}” is removed for good, and links to it stop working. Unpublish it instead to keep it as a draft.
        </ConfirmModal>
      )}
    </>
  );
}

// ---------------------------------------------------------------- Pages the website already has

interface WebsiteRow {
  path: string;
  name: string;
  group: string;
}

const SHOWN = 60;

/** Addresses in one of the website's sitemaps. */
const readSitemap = async (name: string) => {
  const response = await fetch(`/sitemap-${name}.xml`);
  if (!response.ok) throw new Error('No sitemap');
  return [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, address]) => address.replace(SITE, '') || '/');
};

function WebsitePages() {
  const { pages } = useSitePages();
  const { data: saved, error, reload } = useLoad<SavedPage[]>(() => adminAPI.pages.list({ kind: 'existing' }));
  const [places, setPlaces] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const matches = matcher(search);

  useEffect(() => {
    let cancelled = false;
    readSitemap('locations')
      .then((paths) => !cancelled && setPlaces(paths))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const placeName = (path: string) => (path === '/sell-my-phone' ? 'Every location' : `Sell my phone in ${titleCase(path.split('/')[2].replace(/-/g, ' '))}`);
  const own: WebsiteRow[] = pages.filter(({ group }) => group !== 'Phones' && group !== 'Landing pages');
  const known = new Set([...own.map(({ path }) => path), ...places]);
  const rows: WebsiteRow[] = [
    ...own,
    // One that was set to noindex isn't in the sitemap any more
    ...(saved || []).filter(({ path }) => !known.has(path)).map(({ path }) => ({ path, name: path.startsWith('/sell-my-phone') ? placeName(path) : path, group: 'Locations' })),
    ...places.map((path) => ({ path, name: placeName(path), group: 'Locations' })),
  ].filter(({ name, path }) => matches(`${name} ${path}`));
  const changesTo = (path: string) => saved?.find((page) => page.path === path);
  const editPath = ({ path }: WebsiteRow) => `/panel/seo/website?path=${encodeURIComponent(path)}`;

  const columns: Column<WebsiteRow>[] = [
    { heading: 'Page', render: (row) => <NameCell to={editPath(row)} name={row.name} path={row.path} /> },
    { heading: 'Type', render: (row) => row.group },
    { heading: 'SEO title', render: (row) => <TitleCell seo={changesTo(row.path)?.seo} /> },
    { heading: 'Google', render: (row) => <GoogleBadge seo={changesTo(row.path)?.seo} /> },
    { heading: 'Your changes', render: (row) => shortDate(changesTo(row.path)?.updatedAt) || <span className="text-ink-500">None</span>, className: 'whitespace-nowrap' },
    { heading: 'Actions', render: (row) => <Actions edit={editPath(row)} path={row.path} /> },
  ];

  return (
    <>
      <p className="text-sm text-ink-600">The pages the website came with: Home, guides, phone lists{places.length > 0 && ` and ${places.length} location pages`}. Change how they look in Google, their heading, and add text, questions and links.</p>
      <SearchBox value={search} onChange={setSearch} placeholder="Search by page or town" />
      <DataTable columns={columns} rows={rows.slice(0, SHOWN)} rowKey={(row) => row.path} loading={!saved && !error} error={error} onRetry={reload} empty="No pages match." />
      {rows.length > SHOWN && <p className="text-center text-sm text-ink-600">Showing {SHOWN} of {rows.length}. Search for a town to find its page.</p>}
    </>
  );
}

// ---------------------------------------------------------------- Sitemap

const SITEMAPS = [
  { name: 'pages', label: 'Website and landing pages' },
  { name: 'phones', label: 'Phone pages' },
  { name: 'articles', label: 'Blog' },
  { name: 'locations', label: 'Location pages' },
];

function Sitemap() {
  const notify = useNotice();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const address = `${SITE}/sitemap.xml`;

  useEffect(() => {
    let cancelled = false;
    SITEMAPS.forEach(({ name }) =>
      readSitemap(name)
        .then((paths) => !cancelled && setCounts((current) => ({ ...current, [name]: paths.length })))
        .catch(() => undefined),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      notify('Copied');
    } catch {
      notify('Your browser didn’t allow it. Select the address and copy it.', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
      <section className="card p-5 sm:p-6">
        <h2 className="text-lg font-bold text-ink-1000">Your sitemap</h2>
        <p className="mt-1 text-sm text-ink-600">It updates itself. New phones, landing pages and articles are added when you publish them, and pages set to Noindex are left out.</p>
        <p className="mt-4 break-all rounded-xl border border-ink-200 bg-ink-50 px-4 py-3 text-sm font-semibold text-ink-1000">{address}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={copy} className="panel-btn panel-btn-primary">
            <Copy aria-hidden="true" className="h-4 w-4" /> Copy address
          </button>
          <a href="/sitemap.xml" target="_blank" rel="noopener" className="panel-btn panel-btn-outline">
            <ExternalLink aria-hidden="true" className="h-4 w-4" /> Open it
          </a>
        </div>
        <dl className="mt-6 divide-y divide-ink-200 border-t border-ink-200 text-sm">
          {SITEMAPS.map(({ name, label }) => (
            <div key={name} className="flex justify-between gap-4 py-3">
              <dt>
                <a href={`/sitemap-${name}.xml`} target="_blank" rel="noopener" className="text-ink-700 hover:text-brand-700">
                  {label}
                </a>
              </dt>
              <dd className="font-semibold text-ink-1000">{counts[name] ?? '…'}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="card p-5 sm:p-6">
        <h2 className="text-lg font-bold text-ink-1000">Tell Google about it</h2>
        <p className="mt-1 text-sm text-ink-600">You only need to do this once. After that, Google comes back to check it by itself.</p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-ink-700">
          <li>
            Open{' '}
            <a href="https://search.google.com/search-console" target="_blank" rel="noopener" className="panel-link">
              Google Search Console
            </a>{' '}
            and choose recyclemydevice.co.uk.
          </li>
          <li>Press Sitemaps in the menu.</li>
          <li>
            Type <strong className="text-ink-1000">sitemap.xml</strong> and press Submit.
          </li>
        </ol>
        <p className="mt-4 text-sm text-ink-600">For one page you want Google to see sooner, paste its address into the search bar at the top of Search Console and press Request indexing.</p>
        <h2 className="mt-8 text-lg font-bold text-ink-1000">Schema</h2>
        <p className="mt-1 text-sm text-ink-600">Added to every page for you: Organization and Breadcrumb everywhere, Article on blog articles, and FAQ wherever a page has questions.</p>
      </section>
    </div>
  );
}

type Tab = 'phones' | 'landing' | 'website' | 'sitemap';

/** Every page Google can see, and where to change it. */
export default function SeoPages() {
  const [query, setQuery] = useSearchParams();
  const tabs: { id: Tab; label: string }[] = [
    { id: 'phones', label: 'Phone pages' },
    { id: 'landing', label: 'Landing pages' },
    { id: 'website', label: 'Website pages' },
    { id: 'sitemap', label: 'Sitemap' },
  ];
  const tab = tabs.find(({ id }) => id === query.get('tab'))?.id || 'phones';
  return (
    <PanelPage
      title="SEO"
      subtitle={
        <>
          Titles, headings, text and addresses for every page. Blog articles are under{' '}
          <Link to="/panel/content" className="panel-link">
            Content
          </Link>
          .
        </>
      }
    >
      <Tabs label="SEO" value={tab} onChange={(id) => setQuery({ tab: id }, { replace: true })} tabs={tabs} />
      {tab === 'phones' && <Phones />}
      {tab === 'landing' && <LandingPages />}
      {tab === 'website' && <WebsitePages />}
      {tab === 'sitemap' && <Sitemap />}
    </PanelPage>
  );
}
