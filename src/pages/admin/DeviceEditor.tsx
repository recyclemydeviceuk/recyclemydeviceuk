import { ExternalLink, Loader2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type { Faq } from '../../components/FaqList';
import ArticleEditor from '../../components/panel/ArticleEditor';
import Badge from '../../components/panel/Badge';
import Field from '../../components/panel/Field';
import ImagePicker from '../../components/panel/ImagePicker';
import Loading from '../../components/panel/Loading';
import { useNotice } from '../../components/panel/Notice';
import { Card, FaqsCard, GalleryCard, LinksCard, PageSuggestions, SpecsCard } from '../../components/panel/page/Cards';
import PhonePicker from '../../components/panel/page/PhonePicker';
import SeoCard from '../../components/panel/page/SeoCard';
import PanelPage from '../../components/panel/PanelPage';
import { useLoad } from '../../hooks/useLoad';
import { PanelPhone, useSitePages } from '../../hooks/useSitePages';
import { useUnsaved } from '../../hooks/useUnsaved';
import { LinkItem, PhoneDetails, Picture, SeoFields } from '../../seo/managed';
import { phonePath, phoneTitle, shortName, slugify } from '../../seo/phones';
import { adminAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { errorText } from '../../utils/format';
import { Device, DEVICE_STATUSES } from './Devices';

interface Named {
  _id: string;
  name: string;
}

type SavedDevice = Device & PhoneDetails & { slug?: string };

const EMPTY = {
  name: '',
  slug: '',
  brand: '',
  category: '',
  image: '',
  imageAlt: '',
  status: 'active',
  storageOptions: [] as string[],
  conditionOptions: [] as string[],
  networkOptions: [] as string[],
  heading: '',
  description: '',
  content: '',
  specs: [] as { label: string; value: string }[],
  gallery: [] as Picture[],
  faqs: [] as Faq[],
  related: [] as string[],
  links: [] as LinkItem[],
  seo: {} as SeoFields,
};
type Form = typeof EMPTY;

const toForm = (device: SavedDevice): Form => ({
  ...(Object.fromEntries(Object.entries(EMPTY).map(([key, empty]) => [key, device[key as keyof SavedDevice] ?? empty])) as unknown as Form),
  brand: device.brand?._id || '',
});

interface ChoicesProps {
  label: string;
  options: string[];
  value: string[];
  error?: string;
  onChange: (value: string[]) => void;
}

/** Buttons that can each be switched on. Saved values stay visible even if they have left Utilities. */
function Choices({ label, options, value, error, onChange }: ChoicesProps) {
  const all = [...options, ...value.filter((item) => !options.includes(item))];
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-ink-800">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {all.map((option) => {
          const on = value.includes(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(all.filter((item) => (item === option ? !on : value.includes(item))))}
              className={`min-h-10 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                on ? 'border-brand bg-brand text-white' : 'border-ink-200 bg-white text-ink-700 hover:border-brand'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </fieldset>
  );
}

/** Builds a phone and its page on the website, or changes one that is already there. */
export default function DeviceEditor() {
  const { id } = useParams<{ id: string }>();
  const [query] = useSearchParams();
  const navigate = useNavigate();
  const notify = useNotice();
  const { data: device, setData: setDevice, error, reload } = useLoad<SavedDevice>(() => (id ? adminAPI.devices.getById(id) : Promise.resolve({})), id);
  const { data: brands } = useLoad<Named[]>(() => adminAPI.utilities.list('brands'));
  const { data: categories } = useLoad<{ _id: string; value: string; label: string }[]>(() => adminAPI.utilities.list('device-categories'));
  const { data: sizes } = useLoad<Named[]>(() => adminAPI.utilities.list('storage-options'));
  const { data: conditions } = useLoad<Named[]>(() => adminAPI.utilities.list('conditions'));
  const { data: networks } = useLoad<Named[]>(() => adminAPI.utilities.list('network-options'));
  const { phones, pages } = useSitePages();
  const [form, setForm] = useState<Form>(EMPTY);
  const [before, setBefore] = useState('');
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!device) return;
    const loaded = toForm(device);
    setForm(loaded);
    setBefore(JSON.stringify(loaded));
  }, [device]);

  // A new phone starts with every condition and network, which is what customers are asked about
  useEffect(() => {
    if (!id && conditions) setForm((current) => (current.conditionOptions.length ? current : { ...current, conditionOptions: conditions.map(({ name }) => name) }));
  }, [id, conditions]);

  useEffect(() => {
    if (!id && networks) setForm((current) => (current.networkOptions.length ? current : { ...current, networkOptions: networks.map(({ name }) => name) }));
  }, [id, networks]);

  useEffect(() => {
    if (!id && categories?.length === 1) setForm((current) => ({ ...current, category: current.category || categories[0].value }));
  }, [id, categories]);

  const changed = id ? before !== '' && JSON.stringify(form) !== before : Boolean(form.name.trim());
  useUnsaved(changed && !saving);

  const others = useMemo(() => (phones || []).filter((phone) => phone._id !== id), [phones, id]);
  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((current) => ({ ...current, [key]: value }));
  const names = (options: Named[] | null) => (options || []).map(({ name }) => name);
  const missing = {
    name: form.name.trim() ? '' : 'Give the phone a name',
    brand: form.brand ? '' : 'Choose a brand',
    category: form.category ? '' : 'Choose a category',
    storageOptions: form.storageOptions.length ? '' : 'Choose at least one size',
    conditionOptions: form.conditionOptions.length ? '' : 'Choose at least one condition',
    networkOptions: form.networkOptions.length ? '' : 'Choose at least one network',
  };
  const problem = (key: keyof typeof missing) => (checked && missing[key]) || undefined;

  /** Starts a new phone from one that is much the same. Its writing stays behind, so no two pages say the same. */
  const copyFrom = async (source: PanelPhone) => {
    try {
      const { data } = (await adminAPI.devices.getById(source._id)) as unknown as ApiResult<SavedDevice>;
      if (!data) return;
      const { brand, category, storageOptions, conditionOptions, networkOptions, specs, links } = toForm(data);
      setForm((current) => ({ ...current, brand, category, storageOptions, conditionOptions, networkOptions, specs, links, related: [source._id] }));
      notify(`Copied from ${source.name}. Check the storage and specifications.`);
    } catch (failure) {
      notify(errorText(failure), 'error');
    }
  };

  const save = async () => {
    setChecked(true);
    if (Object.values(missing).some(Boolean)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return notify('Some details are missing', 'error');
    }
    setSaving(true);
    const { slug, ...rest } = form;
    const details = { ...rest, name: form.name.trim(), images: form.image ? [form.image] : [], ...(slug !== (device?.slug || '') && { slug: slug || form.name }) };
    try {
      const { data } = (await (id ? adminAPI.devices.update(id, details) : adminAPI.devices.create(details))) as unknown as ApiResult<SavedDevice>;
      notify(form.status === 'active' ? (id ? `${details.name} saved. The website is updated.` : `${details.name} is on the website now.`) : `${details.name} saved. It’s hidden from the website.`);
      if (!id && data) return navigate(`/panel/devices/edit/${data._id}${window.location.search}`, { replace: true });
      if (data) setDevice({ ...data, brand: device?.brand && { ...device.brand, _id: form.brand } });
    } catch (failure) {
      notify(errorText(failure), 'error');
    } finally {
      setSaving(false);
    }
  };

  const back = query.get('from') === 'seo' ? { to: '/panel/seo', label: 'Phone pages' } : { to: '/panel/devices', label: 'All devices' };
  if (id && (!device || !before)) {
    return (
      <PanelPage title="Edit phone" back={back}>
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }

  const name = form.name.trim();
  const saveButton = (
    <button type="button" onClick={save} disabled={saving} className="panel-btn panel-btn-primary">
      {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
      {id ? 'Save changes' : 'Create the page'}
    </button>
  );
  const livePath = id && device?.status === 'active' ? phonePath(device) : '';

  return (
    <PanelPage
      title={id ? device?.name || 'Edit phone' : 'New phone page'}
      subtitle={
        id ? (
          <>
            <Badge tone={DEVICE_STATUSES[device?.status || '']?.tone}>{DEVICE_STATUSES[device?.status || '']?.label}</Badge>
            <span className="ml-2">{changed && 'You have changes that aren’t saved'}</span>
          </>
        ) : (
          'Its page is on the website as soon as you save. Recyclers can then add their prices.'
        )
      }
      back={back}
      actions={
        <>
          {livePath && (
            <a href={livePath} target="_blank" rel="noopener" className="panel-btn panel-btn-outline">
              <ExternalLink aria-hidden="true" className="h-4 w-4" /> See it live
            </a>
          )}
          {saveButton}
        </>
      }
    >
      <PageSuggestions pages={pages} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr,360px] xl:items-start">
        <div className="min-w-0 space-y-6">
          {!id && (
            <Card title="Start from a similar phone" hint="Optional. Copies its brand, storage, networks, specifications and links, but not its text, because Google wants every page to be different.">
              <PhonePicker phones={others} value={[]} onChange={([source]) => copyFrom(others.find(({ _id }) => _id === source) as PanelPhone)} label="Copy from a phone" />
            </Card>
          )}

          <Card title="The phone">
            <Field label="Name" error={problem('name')}>
              <input value={form.name} onChange={(event) => set('name', event.target.value)} maxLength={100} placeholder="iPhone 17 Pro" className="panel-input w-full text-lg font-semibold" />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Brand" error={problem('brand')}>
                <select value={form.brand} onChange={(event) => set('brand', event.target.value)} className="panel-input w-full">
                  <option value="">Choose a brand</option>
                  {brands?.map((brand) => (
                    <option key={brand._id} value={brand._id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Category" error={problem('category')}>
                <select value={form.category} onChange={(event) => set('category', event.target.value)} className="panel-input w-full">
                  <option value="">Choose a category</option>
                  {categories?.map((category) => (
                    <option key={category._id} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Choices label="Storage" options={names(sizes)} value={form.storageOptions} error={problem('storageOptions')} onChange={(value) => set('storageOptions', value)} />
            <Choices label="Conditions" options={names(conditions)} value={form.conditionOptions} error={problem('conditionOptions')} onChange={(value) => set('conditionOptions', value)} />
            <Choices label="Networks" options={names(networks)} value={form.networkOptions} error={problem('networkOptions')} onChange={(value) => set('networkOptions', value)} />
            <p className="text-xs text-ink-500">
              Need another size, brand or network? Add it in{' '}
              <Link to="/panel/utilities" target="_blank" className="panel-link">
                Utilities
              </Link>
              , then reload this page.
            </p>
          </Card>

          <Card title="Page text" hint="All optional. The page already writes its own title, prices and common questions.">
            <Field label="H1 heading" optional hint="Left empty, the website writes the one shown.">
              <input value={form.heading} onChange={(event) => set('heading', event.target.value)} maxLength={150} placeholder={`Sell your ${shortName(name || 'iPhone 17 Pro')}`} className="panel-input w-full" />
            </Field>
            <Field label="Description" optional hint="One or two sentences, shown first under “About”.">
              <textarea value={form.description} onChange={(event) => set('description', event.target.value)} rows={3} maxLength={2000} className="panel-input w-full" />
            </Field>
          </Card>

          <section>
            <h2 className="mb-3 text-lg font-bold text-ink-1000">Page content</h2>
            <ArticleEditor key={device?._id || 'new'} initial={form.content} onChange={(html) => set('content', html)} pages={pages} folder="devices" />
          </section>

          <SpecsCard value={form.specs} onChange={(specs) => set('specs', specs)} />
          <FaqsCard value={form.faqs} onChange={(faqs) => set('faqs', faqs)} hint="Shown before the usual questions, and sent to Google as FAQ schema." />
          <Card title="Related phones" hint="Phones from the same series and the years either side are linked for you. Choose any you want to show first.">
            <PhonePicker phones={others} value={form.related} onChange={(related) => set('related', related)} label="Choose related phones" max={8} />
          </Card>
          <LinksCard value={form.links} onChange={(links) => set('links', links)} pages={pages} />
          <GalleryCard value={form.gallery} onChange={(gallery) => set('gallery', gallery)} />
          <div className="hidden justify-end xl:flex">{saveButton}</div>
        </div>

        <div className="space-y-6">
          <Card title="Main picture">
            <ImagePicker value={form.image} onChange={(url) => set('image', url)} folder="devices" />
            <p className="text-xs text-ink-500">A square picture on a white background looks best.</p>
            <Field label="Alt text" optional hint="What the picture shows. Left empty, the phone’s name is used.">
              <input value={form.imageAlt} onChange={(event) => set('imageAlt', event.target.value)} maxLength={200} placeholder={name} className="panel-input w-full" />
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={(event) => set('status', event.target.value)} className="panel-input w-full">
                {Object.entries(DEVICE_STATUSES).map(([status, { label }]) => (
                  <option key={status} value={status}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
          </Card>
          <SeoCard
            value={form.seo}
            onChange={(seo) => set('seo', seo)}
            folder="/sell/"
            usual={{
              title: phoneTitle(name || 'iPhone 17 Pro'),
              description: `See what your ${name || 'iPhone 17 Pro'} is worth today. Compare offers for ${form.storageOptions[0] || 'every storage size'}${form.storageOptions.length > 1 ? ` to ${form.storageOptions[form.storageOptions.length - 1]}` : ''}, in any condition, with free postage.`,
            }}
            slug={{
              value: form.slug,
              usual: name || 'iPhone 17 Pro',
              onChange: (slug) => set('slug', slug),
              hint: device?.slug && slugify(form.slug || name) !== device.slug ? `/sell/${device.slug} will send people to the new address.` : undefined,
            }}
          />
        </div>
      </div>
      <div className="flex justify-end xl:hidden">{saveButton}</div>
    </PanelPage>
  );
}
