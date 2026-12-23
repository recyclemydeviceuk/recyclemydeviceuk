import { Loader2 } from 'lucide-react';
import Footer from '../components/Footer';
import Header from '../components/Header';
import LandingView, { landingCrumbs } from '../components/page/LandingView';
import { useCurrentPage } from '../seo/pageData';
import { phonePath } from '../seo/phones';
import Seo from '../seo/Seo';
import { absoluteUrl } from '../seo/site';
import { useLivePrices } from '../services/livePrices';
import NotFound from './NotFound';

/** A page made in the panel, such as /sell-iphone or /compare-phone-recycling-prices. */
export default function LandingPage() {
  const { data, missing } = useCurrentPage();
  const prices = useLivePrices(data?.prices);

  if (missing) return <NotFound />;
  if (!data) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="h-10 w-10 animate-spin text-ink-400" aria-label="Loading" />
        </div>
      </div>
    );
  }
  const { managed: page, devices = [], recyclers, posts } = data;
  if (page?.kind !== 'landing') return <NotFound />;

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title={`${page.heading || page.name} | Recycle My Device`}
        description={page.intro || `${page.heading || page.name}. Compare offers from UK recyclers, with free postage.`}
        path={page.path}
        crumbs={landingCrumbs(page)}
        schema={
          page.blocks?.includes('phones') && devices.length > 0
            ? [
                {
                  '@type': 'ItemList',
                  name: `${page.name}: phones you can sell`,
                  numberOfItems: devices.length,
                  itemListElement: devices.map((phone, index) => ({
                    '@type': 'ListItem',
                    position: index + 1,
                    name: phone.name,
                    url: absoluteUrl(phonePath(phone)),
                  })),
                },
              ]
            : []
        }
      />
      <Header />
      <main>
        <LandingView page={page} phones={devices} prices={prices} recyclers={recyclers} posts={posts} />
      </main>
      <Footer />
    </div>
  );
}
