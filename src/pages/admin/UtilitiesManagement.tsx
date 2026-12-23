import { ChevronDown, ChevronUp, ImagePlus, Loader2, Plus } from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';
import Badge from '../../components/panel/Badge';
import Field from '../../components/panel/Field';
import { IMAGE_TYPES, imageProblem } from '../../components/panel/ImagePicker';
import Loading from '../../components/panel/Loading';
import Modal, { ConfirmModal } from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import { useLoad } from '../../hooks/useLoad';
import { adminAPI, UtilityList } from '../../services/api';
import { errorText } from '../../utils/format';

interface Item {
  _id: string;
  name: string;
  label?: string;
  description?: string;
  category?: string;
  order?: number;
  logo?: string;
  isDefault?: boolean;
  phoneReceived?: boolean;
  emailCustomer?: boolean;
  emailMessage?: string;
  nextSteps?: string;
}

interface ExtraField {
  key: 'description' | 'nextSteps' | 'emailMessage' | 'phoneReceived' | 'emailCustomer';
  label: string;
  hint?: string;
  type: 'text' | 'tick';
  required?: boolean;
}

interface Section {
  id: UtilityList;
  title: string;
  /** What one of them is called. */
  one: string;
  about: string;
  /** What an item shows as: most have a name, some a separate label. */
  nameKey: 'name' | 'label';
  placeholder: string;
  extra?: ExtraField[];
  /** Brands are always listed A to Z. */
  fixedOrder?: boolean;
  /** Nothing can be added, renamed or deleted, only described. */
  fixedItems?: boolean;
}

const SECTIONS: Section[] = [
  {
    id: 'brands',
    title: 'Brands',
    one: 'brand',
    about: 'The makers customers can choose from.',
    nameKey: 'name',
    placeholder: 'Google',
    fixedOrder: true,
  },
  {
    id: 'device-categories',
    title: 'Device categories',
    one: 'category',
    about: 'The kinds of device you list, such as smartphones.',
    nameKey: 'label',
    placeholder: 'Tablet',
  },
  {
    id: 'storage-options',
    title: 'Storage',
    one: 'size',
    about: 'The sizes you can give a device.',
    nameKey: 'name',
    placeholder: '256GB',
  },
  {
    id: 'conditions',
    title: 'Conditions',
    one: 'condition',
    about: 'New, Working and Broken are shared by customers, recyclers and you. Change what one means here and it changes on every phone page, at checkout, in the recycler portal and on new orders.',
    nameKey: 'name',
    placeholder: 'New',
    fixedOrder: true,
    fixedItems: true,
    extra: [{ key: 'description', label: 'What it means', hint: 'Up to 50 words. A recycler can still add its own wording next to its price.', type: 'text', required: true }],
  },
  {
    id: 'order-statuses',
    title: 'Order statuses',
    one: 'status',
    about: 'The steps an order goes through.',
    nameKey: 'label',
    placeholder: 'Phone being checked',
    extra: [
      { key: 'emailCustomer', label: 'Email the customer when their order gets here', type: 'tick' },
      { key: 'nextSteps', label: 'What happens next', hint: 'Shown on the tracking page.', type: 'text' },
      { key: 'emailMessage', label: 'Message in the email', hint: 'Leave it empty to use the standard message.', type: 'text' },
      { key: 'phoneReceived', label: 'The recycler has the phone by this step, so it counts as received in Accounts', type: 'tick' },
      { key: 'description', label: 'What it means', hint: 'Shown on the tracking page.', type: 'text' },
    ],
  },
  {
    id: 'payment-statuses',
    title: 'Payment statuses',
    one: 'status',
    about: 'Where the customer’s payment is.',
    nameKey: 'label',
    placeholder: 'Refunded',
  },
  {
    id: 'blog-categories',
    title: 'Blog categories',
    one: 'category',
    about: 'Groups for your articles. Renaming one updates its articles.',
    nameKey: 'name',
    placeholder: 'Selling Tips',
  },
  {
    id: 'faq-categories',
    title: 'FAQ categories',
    one: 'category',
    about: 'Groups on the FAQs page. Renaming one updates its questions.',
    nameKey: 'name',
    placeholder: 'Payment',
  },
];

interface EditorProps {
  section: Section;
  item?: Item;
  nextOrder: number;
  onClose: () => void;
  onSaved: () => void;
}

function ItemEditor({ section, item, nextOrder, onClose, onSaved }: EditorProps) {
  const notify = useNotice();
  const [name, setName] = useState(item?.[section.nameKey] || '');
  const [extra, setExtra] = useState<Record<string, string | boolean>>(() =>
    Object.fromEntries((section.extra || []).map(({ key, type }) => [key, item?.[key] ?? (type === 'tick' ? key === 'emailCustomer' : '')])),
  );
  const [logo, setLogo] = useState<{ file?: File; url: string }>({ url: item?.logo || '' });
  const [saving, setSaving] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const isBrand = section.id === 'brands';

  const chooseLogo = (file?: File) => {
    if (!file) return;
    const problem = imageProblem(file);
    if (problem) return notify(problem, 'error');
    setLogo({ file, url: URL.createObjectURL(file) });
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (isBrand) {
        const form = new FormData();
        form.append('name', name.trim());
        if (logo.file) form.append('logo', logo.file);
        else if (item?.logo && !logo.url) form.append('deleteLogo', 'true');
        await adminAPI.utilities.saveBrand(form, item?._id);
      } else {
        const details = section.fixedItems ? extra : { [section.nameKey]: name.trim(), ...extra };
        if (item) await adminAPI.utilities.update(section.id, item._id, details);
        else await adminAPI.utilities.create(section.id, { ...details, order: nextOrder, ...(section.id === 'storage-options' && { category: 'smartphone' }) });
      }
      notify(item ? 'Saved' : `${name.trim()} added`);
      onSaved();
    } catch (error) {
      notify(errorText(error), 'error');
      setSaving(false);
    }
  };

  return (
    <Modal
      title={item ? `Edit ${item[section.nameKey]}` : `Add a ${section.one}`}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="panel-btn panel-btn-outline">
            Cancel
          </button>
          <button type="submit" form="utility" disabled={saving} className="panel-btn panel-btn-primary">
            {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
            Save
          </button>
        </>
      }
    >
      <form id="utility" onSubmit={save} className="space-y-5">
        {!section.fixedItems && (
          <Field label="Name">
            <input data-first value={name} onChange={(event) => setName(event.target.value)} required maxLength={60} placeholder={section.placeholder} className="panel-input w-full" />
          </Field>
        )}
        {isBrand && (
          <div>
            <p className="mb-1.5 text-sm font-medium text-ink-800">
              Logo <span className="font-normal text-ink-500">(optional)</span>
            </p>
            <div className="flex items-center gap-4">
              <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-ink-200">
                {logo.url ? <img src={logo.url} alt="" className="h-full w-full object-contain p-1" /> : <ImagePlus aria-hidden="true" className="h-6 w-6 text-ink-400" />}
              </span>
              <span className="flex gap-4 text-sm">
                <button type="button" onClick={() => picker.current?.click()} className="panel-link">
                  {logo.url ? 'Change' : 'Choose a logo'}
                </button>
                {logo.url && (
                  <button type="button" onClick={() => setLogo({ url: '' })} className="font-semibold text-ink-600 hover:text-red-600">
                    Remove
                  </button>
                )}
              </span>
              <input ref={picker} type="file" accept={IMAGE_TYPES} aria-label="Logo" className="hidden" onChange={(event) => chooseLogo(event.target.files?.[0])} />
            </div>
          </div>
        )}
        {section.extra?.map(({ key, label, hint, type, required }) =>
          type === 'tick' ? (
            <label key={key} className="flex cursor-pointer items-start gap-3 text-sm text-ink-800">
              <input
                type="checkbox"
                checked={Boolean(extra[key])}
                onChange={(event) => setExtra({ ...extra, [key]: event.target.checked })}
                className="mt-0.5 h-4 w-4 flex-shrink-0 accent-brand"
              />
              {label}
            </label>
          ) : (
            <Field key={key} label={label} hint={hint} optional={!required}>
              <textarea
                value={String(extra[key])}
                onChange={(event) => setExtra({ ...extra, [key]: event.target.value })}
                required={required}
                rows={3}
                maxLength={600}
                className="panel-input w-full"
              />
            </Field>
          ),
        )}
      </form>
    </Modal>
  );
}

function ListSection({ section }: { section: Section }) {
  const notify = useNotice();
  const { data: items, setData: setItems, error, reload } = useLoad<Item[]>(() => adminAPI.utilities.list(section.id), section.id);
  const [editing, setEditing] = useState<Item | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Item | null>(null);
  const [busy, setBusy] = useState(false);

  const nameOf = (item: Item) => item[section.nameKey] || item.name;

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await adminAPI.utilities.remove(section.id, deleting._id);
      notify(`${nameOf(deleting)} deleted`);
      await reload();
    } catch (failure) {
      notify(errorText(failure), 'error');
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  };

  /** Moves an item one place and saves the numbers that changed. */
  const move = async (index: number, by: 1 | -1) => {
    if (!items) return;
    const next = [...items];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    const numbered = next.map((item, position) => ({ ...item, order: position + 1 }));
    const changed = numbered.filter((item, position) => next[position].order !== item.order);
    setItems(numbered);
    setBusy(true);
    try {
      await Promise.all(changed.map(({ _id, order }) => adminAPI.utilities.update(section.id, _id, { order })));
    } catch (failure) {
      notify(errorText(failure), 'error');
      await reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 max-w-xl">
          <h2 className="text-lg font-bold text-ink-1000">{section.title}</h2>
          <p className="mt-0.5 text-sm text-ink-600">{section.about}</p>
        </div>
        {!section.fixedItems && (
          <button type="button" onClick={() => setEditing('new')} className="panel-btn panel-btn-primary">
            <Plus aria-hidden="true" className="h-4 w-4" /> Add a {section.one}
          </button>
        )}
      </div>

      {!items ? (
        <Loading error={error} onRetry={reload} />
      ) : items.length === 0 ? (
        <p className="card px-6 py-14 text-center text-ink-600">Nothing here yet.</p>
      ) : (
        <ul className="card divide-y divide-ink-200">
          {items.map((item, index) => (
            <li key={item._id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
              {!section.fixedOrder && (
                <span className="flex flex-col">
                  <button
                    type="button"
                    disabled={busy || index === 0}
                    onClick={() => move(index, -1)}
                    aria-label={`Move ${nameOf(item)} up`}
                    className="rounded p-0.5 text-ink-600 hover:bg-ink-100 disabled:opacity-30"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={busy || index === items.length - 1}
                    onClick={() => move(index, 1)}
                    aria-label={`Move ${nameOf(item)} down`}
                    className="rounded p-0.5 text-ink-600 hover:bg-ink-100 disabled:opacity-30"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </span>
              )}
              {section.id === 'brands' && (
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-ink-200 text-sm font-bold text-ink-500">
                  {item.logo ? <img src={item.logo} alt="" className="h-full w-full object-contain p-0.5" /> : item.name.slice(0, 1)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-semibold text-ink-1000">
                  {nameOf(item)}
                  {item.phoneReceived && <Badge tone="green">Phone received</Badge>}
                  {item.emailCustomer === false && <Badge>No email</Badge>}
                </p>
                {(item.nextSteps || item.description) && <p className="mt-0.5 line-clamp-2 text-sm text-ink-600">{item.nextSteps || item.description}</p>}
              </div>
              <span className="flex flex-shrink-0 gap-3 text-sm">
                <button type="button" onClick={() => setEditing(item)} className="panel-link">
                  Edit
                </button>
                {!item.isDefault && !section.fixedItems && (
                  <button type="button" onClick={() => setDeleting(item)} className="font-semibold text-ink-600 hover:text-red-600">
                    Delete
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <ItemEditor
          section={section}
          item={editing === 'new' ? undefined : editing}
          nextOrder={Math.max(0, ...(items || []).map(({ order }) => order || 0)) + 1}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
      {deleting && (
        <ConfirmModal title={`Delete ${nameOf(deleting)}?`} confirmLabel="Delete" danger busy={busy} onClose={() => setDeleting(null)} onConfirm={remove}>
          This can’t be undone. Anything still being used can’t be deleted.
        </ConfirmModal>
      )}
    </section>
  );
}

export default function UtilitiesManagement() {
  const [chosen, setChosen] = useState<UtilityList>('brands');
  const section = SECTIONS.find(({ id }) => id === chosen) as Section;

  return (
    <PanelPage title="Utilities" subtitle="The lists the website and both portals choose from">
      <div className="grid gap-6 lg:grid-cols-[220px,1fr] lg:items-start">
        <select aria-label="List" value={chosen} onChange={(event) => setChosen(event.target.value as UtilityList)} className="panel-input w-full lg:hidden">
          {SECTIONS.map(({ id, title }) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
        <ul className="card hidden p-2 lg:block">
          {SECTIONS.map(({ id, title }) => (
            <li key={id}>
              <button
                type="button"
                aria-pressed={id === chosen}
                onClick={() => setChosen(id)}
                className={`w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                  id === chosen ? 'bg-brand-100 text-brand-700' : 'text-ink-700 hover:bg-ink-100'
                }`}
              >
                {title}
              </button>
            </li>
          ))}
        </ul>
        <ListSection key={chosen} section={section} />
      </div>
    </PanelPage>
  );
}
