import { Loader2, Upload } from 'lucide-react';
import { ChangeEvent, FormEvent, useState } from 'react';
import { useParams } from 'react-router-dom';
import Badge from '../../components/panel/Badge';
import Field from '../../components/panel/Field';
import Loading from '../../components/panel/Loading';
import { useNotice } from '../../components/panel/Notice';
import OfferForm from '../../components/panel/OfferForm';
import PanelPage from '../../components/panel/PanelPage';
import TermsEditor from '../../components/panel/TermsEditor';
import Switch from '../../components/recycler/Switch';
import { SavedTerms } from '../../data/offer';
import { useLoad } from '../../hooks/useLoad';
import { adminAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { errorText, shortDate, titleCase } from '../../utils/format';
import { IMAGE_TYPES, shrinkImage, toDataUrl } from '../../utils/image';
import { Partner, recyclerTone } from './RecyclerManagement';

const toForm = (partner: Partner) => ({
  companyName: partner.companyName || '',
  name: partner.name || '',
  email: partner.email || '',
  phone: partner.phone || '',
  website: partner.website || '',
  address: partner.address || '',
  city: partner.city || '',
  postcode: partner.postcode || '',
  businessDescription: partner.businessDescription || '',
  logo: partner.logo || '',
  isActive: partner.isActive ?? true,
  usps: [0, 1, 2].map((index) => partner.usps?.[index] || ''),
});

type Form = ReturnType<typeof toForm>;
type TextField = 'companyName' | 'name' | 'email' | 'phone' | 'website' | 'address' | 'city' | 'postcode';

function DetailsForm({ partner, onSaved }: { partner: Partner; onSaved: (partner: Partner) => void }) {
  const notify = useNotice();
  const [form, setForm] = useState<Form>(() => toForm(partner));
  const [saving, setSaving] = useState(false);
  const before = toForm(partner);
  // Only what was changed is sent, so nothing else can be overwritten by accident
  const changes = Object.fromEntries(Object.entries(form).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(before[key as keyof Form])));
  const changed = Object.keys(changes).length > 0;

  const set = (change: Partial<Form>) => setForm((current) => ({ ...current, ...change }));
  const box = (name: TextField) => ({
    value: form[name],
    maxLength: 200,
    onChange: (event: ChangeEvent<HTMLInputElement>) => set({ [name]: event.target.value }),
    className: 'panel-input w-full',
  });

  const chooseLogo = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      // The logo is sent with every price list, so it has to stay small
      set({ logo: await toDataUrl(await shrinkImage(file, 400, 'image/webp')) });
    } catch (failure) {
      notify(errorText(failure), 'error');
    }
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = (await adminAPI.recyclers.update(partner._id, changes)) as unknown as ApiResult<Partner>;
      if (response.data) {
        onSaved(response.data);
        setForm(toForm(response.data));
      }
      notify('Details saved');
    } catch (failure) {
      notify(errorText(failure), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="card space-y-6 p-5 sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-ink-1000">Company details</h2>
        <p className="mt-1 text-sm text-ink-600">The recycler can read these but not change them. It emails us when something is different.</p>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-2xl p-4 ring-1 ring-inset ring-ink-200">
        <div>
          <h3 className="font-bold text-ink-1000">Taking new orders</h3>
          <p className="mt-0.5 text-sm text-ink-600">
            {form.isActive ? 'Customers can see its prices.' : 'Its prices are hidden from customers.'} The recycler can also turn this on and off.
          </p>
        </div>
        <Switch on={form.isActive} onChange={(isActive) => set({ isActive })} label="Taking new orders" />
      </div>

      <div className="flex flex-wrap items-center gap-5">
        <div className="flex h-24 w-40 items-center justify-center rounded-xl border border-ink-200 p-2 text-sm text-ink-500">
          {form.logo ? <img src={form.logo} alt={`${partner.companyName} logo`} className="max-h-full max-w-full object-contain" /> : 'No logo yet'}
        </div>
        <div>
          <label className="panel-btn panel-btn-outline cursor-pointer focus-within:border-brand">
            <Upload aria-hidden="true" className="h-4 w-4" />
            {form.logo ? 'Change logo' : 'Add logo'}
            <input type="file" accept={IMAGE_TYPES} onChange={chooseLogo} className="sr-only" />
          </label>
          <p className="mt-2 text-xs text-ink-500">JPG, PNG or WebP. Shown next to its prices.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Company name">
          <input required {...box('companyName')} />
        </Field>
        <Field label="Contact name">
          <input required {...box('name')} />
        </Field>
        <Field label="Email" hint="The recycler signs in with this email, and new orders go to it. Changing it signs them out.">
          <input type="email" required {...box('email')} />
        </Field>
        <Field label="Phone number">
          <input type="tel" required {...box('phone')} />
        </Field>
        <Field label="Website" optional>
          <input placeholder="www.example.co.uk" {...box('website')} />
        </Field>
        <Field label="Address" optional>
          <input {...box('address')} />
        </Field>
        <Field label="Town or city" optional>
          <input {...box('city')} />
        </Field>
        <Field label="Postcode" optional>
          <input {...box('postcode')} />
        </Field>
        <Field label="About the company" optional className="sm:col-span-2">
          <textarea
            value={form.businessDescription}
            onChange={(event) => set({ businessDescription: event.target.value })}
            rows={4}
            maxLength={2000}
            className="panel-input w-full"
          />
        </Field>
      </div>

      <fieldset>
        <legend className="font-bold text-ink-1000">Why customers should choose it</legend>
        <p className="mt-1 text-sm text-ink-600">Three short points. The first two are shown next to its prices.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {form.usps.map((usp, index) => (
            <Field key={index} label={`Point ${index + 1}`} optional>
              <input
                value={usp}
                maxLength={40}
                onChange={(event) => set({ usps: form.usps.map((text, other) => (other === index ? event.target.value : text)) })}
                className="panel-input w-full"
              />
            </Field>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap justify-end gap-2 border-t border-ink-200 pt-5">
        {changed && (
          <button type="button" onClick={() => setForm(before)} className="panel-btn panel-btn-outline">
            Undo
          </button>
        )}
        <button type="submit" disabled={saving || !changed} className="panel-btn panel-btn-primary">
          {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
          Save details
        </button>
      </div>
    </form>
  );
}

/** Everything about one recycler that customers read. Recyclers can't change it themselves, so it is all done here. */
export default function RecyclerEditor() {
  const { id = '' } = useParams<{ id: string }>();
  const { data: partner, setData: setPartner, error, reload } = useLoad<Partner>(() => adminAPI.recyclers.getById(id), id);
  const { data: saved, setData: setSaved, error: termsError, reload: reloadTerms } = useLoad<SavedTerms>(() => adminAPI.recyclerTerms(id), id);
  const back = { to: '/panel/recyclers', label: 'All recyclers' };

  if (!partner) {
    return (
      <PanelPage title="Recycler" back={back}>
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }

  const name = partner.companyName;
  return (
    <PanelPage
      title={name}
      subtitle={`Joined ${shortDate(partner.createdAt)}. Last signed in: ${shortDate(partner.lastLogin) || 'never'}.`}
      back={back}
      actions={<Badge tone={recyclerTone(partner.status)}>{titleCase(partner.status)}</Badge>}
    >
      <DetailsForm partner={partner} onSaved={setPartner} />
      {saved ? (
        <>
          <OfferForm id={id} name={name} saved={saved.offer} meanings={saved.conditions} onSaved={(offer) => setSaved({ ...saved, offer })} />
          <TermsEditor
            id={id}
            name={name}
            saved={saved.terms}
            offer={saved.offer}
            meanings={saved.conditions}
            history={saved.history}
            onPublished={(terms) =>
              setSaved({
                ...saved,
                terms,
                history: [{ version: terms.version, publishedAt: terms.publishedAt }, ...saved.history.filter(({ version }) => version !== terms.version)],
              })
            }
          />
        </>
      ) : (
        <Loading error={termsError} onRetry={reloadTerms} />
      )}
    </PanelPage>
  );
}
