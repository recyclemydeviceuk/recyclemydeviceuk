import { Loader2 } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Field from '../../components/panel/Field';
import ImagePicker from '../../components/panel/ImagePicker';
import Loading from '../../components/panel/Loading';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import { useLoad } from '../../hooks/useLoad';
import { adminAPI } from '../../services/api';
import { errorText } from '../../utils/format';
import { Device, DEVICE_STATUSES } from './Devices';

interface Named {
  _id: string;
  name: string;
}

const EMPTY = {
  name: '',
  brand: '',
  category: '',
  description: '',
  image: '',
  status: 'active',
  storageOptions: [] as string[],
  conditionOptions: [] as string[],
  networkOptions: [] as string[],
};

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

/** Adds a device, or changes one that is already there. */
export default function DeviceEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const notify = useNotice();
  const { data: device, error, reload } = useLoad<Device>(() => (id ? adminAPI.devices.getById(id) : Promise.resolve({})), id);
  const { data: brands } = useLoad<Named[]>(() => adminAPI.utilities.list('brands'));
  const { data: categories } = useLoad<{ _id: string; value: string; label: string }[]>(() => adminAPI.utilities.list('device-categories'));
  const { data: sizes } = useLoad<Named[]>(() => adminAPI.utilities.list('storage-options'));
  const { data: conditions } = useLoad<Named[]>(() => adminAPI.utilities.list('conditions'));
  const { data: networks } = useLoad<Named[]>(() => adminAPI.utilities.list('network-options'));
  const [form, setForm] = useState(EMPTY);
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!device) return;
    setForm({
      name: device.name,
      brand: device.brand?._id || '',
      category: device.category,
      description: device.description || '',
      image: device.image || '',
      status: device.status,
      storageOptions: device.storageOptions,
      conditionOptions: device.conditionOptions,
      networkOptions: device.networkOptions,
    });
  }, [device]);

  // A new device starts with every condition and network, which is what customers are asked about
  useEffect(() => {
    if (!id && conditions) setForm((current) => (current.conditionOptions.length ? current : { ...current, conditionOptions: conditions.map(({ name }) => name) }));
  }, [id, conditions]);

  useEffect(() => {
    if (!id && networks) setForm((current) => (current.networkOptions.length ? current : { ...current, networkOptions: networks.map(({ name }) => name) }));
  }, [id, networks]);

  useEffect(() => {
    if (!id && categories?.length === 1) setForm((current) => ({ ...current, category: current.category || categories[0].value }));
  }, [id, categories]);

  const set = <K extends keyof typeof EMPTY>(key: K, value: (typeof EMPTY)[K]) => setForm((current) => ({ ...current, [key]: value }));
  const names = (options: Named[] | null) => (options || []).map(({ name }) => name);
  const missing = {
    name: form.name.trim() ? '' : 'Give the device a name',
    brand: form.brand ? '' : 'Choose a brand',
    category: form.category ? '' : 'Choose a category',
    storageOptions: form.storageOptions.length ? '' : 'Choose at least one size',
    conditionOptions: form.conditionOptions.length ? '' : 'Choose at least one condition',
    networkOptions: form.networkOptions.length ? '' : 'Choose at least one network',
  };
  const problem = (key: keyof typeof missing) => (checked && missing[key]) || undefined;

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setChecked(true);
    if (Object.values(missing).some(Boolean)) return notify('Some details are missing', 'error');
    setSaving(true);
    const details = { ...form, name: form.name.trim(), description: form.description.trim(), images: form.image ? [form.image] : [] };
    try {
      await (id ? adminAPI.devices.update(id, details) : adminAPI.devices.create(details));
      notify(id ? `${details.name} saved` : `${details.name} added`);
      navigate('/panel/devices');
    } catch (failure) {
      notify(errorText(failure), 'error');
      setSaving(false);
    }
  };

  const back = { to: '/panel/devices', label: 'All devices' };
  if (id && !device) {
    return (
      <PanelPage title="Edit device" back={back}>
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }

  return (
    <PanelPage
      title={id ? device?.name || 'Edit device' : 'Add a device'}
      subtitle={id ? undefined : 'Recyclers can set prices for it as soon as it’s added'}
      back={back}
    >
      <form onSubmit={save} noValidate className="grid gap-6 lg:grid-cols-[1fr,320px] lg:items-start">
        <div className="card space-y-6 p-5 sm:p-6">
          <Field label="Name" error={problem('name')}>
            <input value={form.name} onChange={(event) => set('name', event.target.value)} maxLength={100} placeholder="iPhone 17 Pro" className="panel-input w-full" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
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
            <Link to="/panel/utilities" className="panel-link">
              Utilities
            </Link>
            .
          </p>
          <Field label="Description" optional>
            <textarea value={form.description} onChange={(event) => set('description', event.target.value)} rows={4} maxLength={2000} className="panel-input w-full" />
          </Field>
        </div>

        <div className="space-y-6">
          <div className="card space-y-5 p-5 sm:p-6">
            <div>
              <p className="mb-1.5 text-sm font-medium text-ink-800">Picture</p>
              <ImagePicker value={form.image} onChange={(url) => set('image', url)} folder="devices" />
              <p className="mt-2 text-xs text-ink-500">A square picture on a white background looks best.</p>
            </div>
            <Field label="Status">
              <select value={form.status} onChange={(event) => set('status', event.target.value)} className="panel-input w-full">
                {Object.entries(DEVICE_STATUSES).map(([name, { label }]) => (
                  <option key={name} value={name}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="panel-btn panel-btn-primary flex-1">
              {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
              {id ? 'Save changes' : 'Add device'}
            </button>
            <Link to="/panel/devices" className="panel-btn panel-btn-outline">
              Cancel
            </Link>
          </div>
        </div>
      </form>
    </PanelPage>
  );
}
