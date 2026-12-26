import { useState } from 'react';
import Facts from '../../components/panel/Facts';
import Loading from '../../components/panel/Loading';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import AskToChange from '../../components/recycler/AskToChange';
import Switch from '../../components/recycler/Switch';
import { useRecycler } from '../../contexts/RecyclerContext';
import { errorText } from '../../utils/format';

const NOT_ADDED = <span className="font-normal text-ink-500">Not added yet</span>;

/** What we and customers know about the recycler. Only "taking new orders" can be changed here. */
export default function RecyclerProfile() {
  const notify = useNotice();
  const { profile, partnerId, error, fetchProfile, setTakingOrders } = useRecycler();
  const [saving, setSaving] = useState(false);

  if (!profile) {
    return (
      <PanelPage title="Profile">
        <Loading error={error || undefined} onRetry={fetchProfile} />
      </PanelPage>
    );
  }

  const taking = profile.isActive ?? true;
  const change = async (on: boolean) => {
    setSaving(true);
    try {
      await setTakingOrders(on);
      notify(on ? 'Customers can sell to you again' : 'Your prices are hidden until you turn this back on');
    } catch (failure) {
      notify(errorText(failure, 'We couldn’t save this. Please try again.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const points = profile.usps?.filter(Boolean) || [];

  return (
    <PanelPage title="Profile" subtitle={`Partner ID ${partnerId}`}>
      <AskToChange title="Need to change your details?" about="company details">
        We check and update company details for you, so customers can trust what they read.
      </AskToChange>

      <section className="card flex items-center justify-between gap-4 p-5 sm:p-6">
        <div>
          <h2 className="font-bold text-ink-1000">Taking new orders</h2>
          <p className="mt-1 text-sm text-ink-600">
            {taking ? 'Customers can see your prices and sell to you.' : 'Your prices are hidden, so customers can’t sell to you.'}
          </p>
        </div>
        <Switch on={taking} onChange={change} disabled={saving} label="Taking new orders" />
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="mb-5 font-bold text-ink-1000">Company details</h2>
        {profile.logo && (
          <div className="mb-6 flex h-24 w-40 items-center justify-center rounded-xl border border-ink-200 p-2">
            <img src={profile.logo} alt="Your logo" className="max-h-full max-w-full object-contain" />
          </div>
        )}
        <Facts
          items={[
            ['Company name', profile.companyName],
            ['Contact name', profile.name],
            ['Email you sign in with', profile.email],
            ['Phone number', profile.phone],
            ['Website', profile.website || NOT_ADDED],
            ['Address', [profile.address, profile.city, profile.postcode].filter(Boolean).join(', ') || NOT_ADDED],
            ['Logo', !profile.logo && NOT_ADDED],
          ]}
        />
        <div className="mt-6 border-t border-ink-200 pt-5">
          <h3 className="text-sm font-bold text-ink-1000">About your company</h3>
          <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-ink-700">{profile.businessDescription || NOT_ADDED}</p>
        </div>
        <div className="mt-6 border-t border-ink-200 pt-5">
          <h3 className="text-sm font-bold text-ink-1000">Why customers should choose you</h3>
          {points.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-700 marker:text-brand">
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm">{NOT_ADDED}</p>
          )}
        </div>
      </section>
    </PanelPage>
  );
}
