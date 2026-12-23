import { Loader2 } from 'lucide-react';
import { Navigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import { useCurrentPage } from '../seo/pageData';
import { phoneGroups, phonePath, phoneSlug, relatedPhones, seriesOf } from '../seo/phones';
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
  const { data, missing } = useCurrentPage();
  const { devices, failed } = useCatalogue(data?.devices);
  const prices = useLivePrices(data?.prices);

  if (!devices) return failed && missing ? <NotFound /> : <Loading />;

  const groups = phoneGroups(devices);
  const device = devices.find((phone) => phoneSlug(phone) === slug);
  if (device) {
    return (
      <PhoneDetail
        key={device._id}
        device={device}
        prices={prices}
        related={relatedPhones(device, devices, data?.details?.related)}
        series={seriesOf(device, devices)}
        brand={groups.find((group) => group.kind === 'brand' && group.matches(device)) || null}
        details={data?.details}
        posts={data?.posts}
      />
    );
  }

  const group = groups.find((candidate) => candidate.slug === slug);
  if (group) return <PhoneGroupPage group={group} groups={groups} devices={devices} prices={prices} />;
  return missing ? <NotFound /> : <Loading />; // it may have moved, which the page's data will say
}

/** Old addresses used the phone's database id. Send them to the readable one. */
export function OldPhoneAddress() {
  const { id } = useParams<{ id: string }>();
  const { devices, failed } = useCatalogue();
  if (!devices) return failed ? <NotFound /> : <Loading />;

  const device = devices.find((phone) => phone._id === id);
  return device ? <Navigate to={phonePath(device)} replace /> : <NotFound />;
}
