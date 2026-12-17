import { Loader2, Upload } from 'lucide-react';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import Field from '../../components/panel/Field';
import Loading from '../../components/panel/Loading';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import Switch from '../../components/recycler/Switch';
import { useRecycler } from '../../contexts/RecyclerContext';
import { errorText } from '../../utils/format';
import { IMAGE_TYPES, shrinkImage, toDataUrl } from '../../utils/image';

const EMPTY = {
  name: '',
  companyName: '',
  phone: '',
  website: '',
  address: '',
  city: '',
  postcode: '',
  businessDescription: '',
  logo: '',
  isActive: true,
  usps: ['', '', ''],
};

type Form = typeof EMPTY;

export default function RecyclerProfile() {
  const notify = useNotice();
  const { profile, partnerId, error, fetchProfile, updateProfile } = useRecycler();
  const [form, setForm] = useState<Form>(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setForm({
      name: profile.name || '',
      companyName: profile.companyName || '',
      phone: profile.phone || '',
      website: profile.website || '',
      address: profile.address || '',
      city: profile.city || '',
      postcode: profile.postcode || '',
      businessDescription: profile.businessDescription || '',
      logo: profile.logo || '',
      isActive: profile.isActive ?? true,
      usps: [0, 1, 2].map((index) => profile.usps?.[index] || ''),
    });
  }, [profile]);

  if (!profile) {
    return (
      <PanelPage title="Profile">
        <Loading error={error || undefined} onRetry={fetchProfile} />
      </PanelPage>
    );
  }

  const set = (changes: Partial<Form>) => setForm((current) => ({ ...current, ...changes }));

  /** Everything needed for a plain text box. */
  const box = (name: 'name' | 'companyName' | 'phone' | 'website' | 'address' | 'city' | 'postcode') => ({
    name,
    value: form[name],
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
      await updateProfile({ ...form, usps: form.usps.map((usp) => usp.trim()).filter(Boolean) });
      notify('Your profile is saved');
    } catch (failure) {
      notify(errorText(failure, 'We couldn’t save your profile. Please try again.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PanelPage title="Profile" subtitle={`Partner ID ${partnerId}`}>
      <form onSubmit={save} className="space-y-6">
        <section className="card flex items-center justify-between gap-4 p-5">
          <div>
            <h2 className="font-bold text-ink-1000">Taking new orders</h2>
            <p className="mt-1 text-sm text-ink-600">
              {form.isActive ? 'Customers can see your prices and sell to you.' : 'Your prices are hidden, so customers can’t sell to you.'}
            </p>
          </div>
          <Switch on={form.isActive} onChange={(isActive) => set({ isActive })} label="Taking new orders" />
        </section>

        <section className="card p-5">
          <h2 className="font-bold text-ink-1000">Logo</h2>
          <div className="mt-4 flex flex-wrap items-center gap-5">
            <div className="flex h-24 w-40 items-center justify-center rounded-xl border border-ink-200 p-2 text-sm text-ink-500">
              {form.logo ? <img src={form.logo} alt="Your logo" className="max-h-full max-w-full object-contain" /> : 'No logo yet'}
            </div>
            <div>
              <label className="panel-btn panel-btn-outline cursor-pointer focus-within:border-brand">
                <Upload aria-hidden="true" className="h-4 w-4" />
                {form.logo ? 'Change logo' : 'Add logo'}
                <input type="file" accept={IMAGE_TYPES} onChange={chooseLogo} className="sr-only" />
              </label>
              <p className="mt-2 text-xs text-ink-500">JPG, PNG or WebP. Shown in this portal and next to your prices.</p>
            </div>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 font-bold text-ink-1000">Company details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company name">
              <input required {...box('companyName')} />
            </Field>
            <Field label="Contact name">
              <input required {...box('name')} />
            </Field>
            <Field label="Email" hint="You sign in with this email. Contact us if you need to change it.">
              <input type="email" value={profile.email} readOnly disabled className="panel-input w-full" />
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
            <Field label="About your company" optional className="sm:col-span-2">
              <textarea
                value={form.businessDescription}
                onChange={(event) => set({ businessDescription: event.target.value })}
                rows={4}
                className="panel-input w-full"
              />
            </Field>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="font-bold text-ink-1000">Why customers should choose you</h2>
          <p className="mt-1 text-sm text-ink-600">Three short points. The first two are shown next to your prices.</p>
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
        </section>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="panel-btn panel-btn-primary">
            {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
            Save profile
          </button>
        </div>
      </form>
    </PanelPage>
  );
}
