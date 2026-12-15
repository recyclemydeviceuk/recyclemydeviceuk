import { Loader2 } from 'lucide-react';
import { Navigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import { useBuiltPageData } from '../seo/pageData';
import { phoneGroups, phonePath, relatedPhones, seriesOf, slugify } from '../seo/phones';
import { useCatalogue } from '../services/catalogue';
import { useLivePrices } from '../services/livePrices';
import NotFound from './NotFound';
import PhoneDetail from './PhoneDetail';
import PhoneGroupPage from './PhoneGroupPage';

function Loading() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-10 w-10 animate-spin text-ink-400" aria-label="Loading" />
      </div>
    </div>
  );
}

/** /sell/iphone-15, /sell/iphone-15-series and /sell/iphone: one phone, one series or one maker. */
export default function SellPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const built = useBuiltPageData(`/sell/${slug}`);
  const { devices, failed } = useCatalogue(built?.devices);
  const prices = useLivePrices(built?.prices);

  if (!devices) return failed ? <NotFound /> : <Loading />;

  const groups = phoneGroups(devices);
  const device = devices.find((phone) => slugify(phone.name) === slug);
  if (device) {
    return (
      <PhoneDetail
        key={device._id}
        device={device}
        prices={prices}
        related={relatedPhones(device, devices)}
        series={seriesOf(device, devices)}
        brand={groups.find((group) => group.kind === 'brand' && group.matches(device)) || null}
      />
    );
  }

  const group = groups.find((candidate) => candidate.slug === slug);
  return group ? <PhoneGroupPage group={group} groups={groups} devices={devices} prices={prices} /> : <NotFound />;
}

/** Old addresses used the phone's database id. Send them to the readable one. */
export function OldPhoneAddress() {
  const { id } = useParams<{ id: string }>();
  const { devices, failed } = useCatalogue();
  if (!devices) return failed ? <NotFound /> : <Loading />;

  const device = devices.find((phone) => phone._id === id);
  return device ? <Navigate to={phonePath(device)} replace /> : <NotFound />;
}
