import { deviceImage } from '../data/deviceImages';
import { CatalogueDevice } from '../services/catalogue';
import { phonePath } from './phones';
import { PriceList } from './prices';
import { absoluteUrl } from './site';

/**
 * The phone and the range of prices on its page, for Google. Recyclers buy the phone here, they don't sell it, and
 * "Buy" is how schema.org says so. A phone nobody is buying today has no prices, so it gets no product.
 */
export function phoneSchema(device: CatalogueDevice, list: PriceList, description: string): object[] {
  const prices = list.flatMap((recycler) => Object.values(recycler.storage).flatMap((conditions) => Object.values(conditions))).filter((price) => price > 0);
  if (prices.length === 0) return [];
  const url = absoluteUrl(phonePath(device));
  const image = deviceImage(device.image);
  return [
    {
      '@type': 'Product',
      '@id': `${url}#product`,
      name: device.name,
      description,
      url,
      image: image.startsWith('/') ? absoluteUrl(image) : image,
      category: 'Mobile phones',
      ...(device.brand?.name && { brand: { '@type': 'Brand', name: device.brand.name } }),
      offers: {
        '@type': 'AggregateOffer',
        businessFunction: 'http://purl.org/goodrelations/v1#Buy',
        priceCurrency: 'GBP',
        lowPrice: Math.min(...prices),
        highPrice: Math.max(...prices),
        offerCount: prices.length,
        url,
      },
    },
  ];
}
