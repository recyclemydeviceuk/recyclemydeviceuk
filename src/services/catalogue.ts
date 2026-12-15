import { deviceAPI, pricingAPI } from './api';
import { ApiResult } from './apiTypes';

export interface CatalogueDevice {
  _id: string;
  name: string;
  image: string;
  brand: { _id: string; name: string };
  storageOptions?: string[];
}

export interface CatalogueOffer {
  recycler: { id: string; name: string; logo: string; city: string };
  price: number;
}

let catalogue: Promise<CatalogueDevice[]> | null = null;

/** The full phone list, fetched once and shared by every homepage section. */
export function getCatalogue(): Promise<CatalogueDevice[]> {
  if (!catalogue) {
    catalogue = deviceAPI
      .getAllDevices({ limit: 100 })
      .then((response) => {
        const result = response as unknown as ApiResult<CatalogueDevice[]>;
        return result?.success ? result.data || [] : [];
      })
      .catch((error) => {
        catalogue = null; // let the next section or visit try again
        throw error;
      });
  }
  return catalogue;
}

/** Live offers for one phone, best price first. */
export async function getOffers(deviceId: string, storage: string | undefined, condition: string) {
  const response = (await pricingAPI.getDevicePrices(deviceId, storage, condition)) as unknown as ApiResult<{
    offers?: CatalogueOffer[];
  }>;
  return (response?.data?.offers || []).filter((offer) => offer.price > 0).sort((a, b) => b.price - a.price);
}

/** First phone whose name matches each pattern, skipping any the catalogue does not have. */
export function pickDevices(devices: CatalogueDevice[], patterns: RegExp[]): CatalogueDevice[] {
  return patterns
    .map((pattern) => devices.find((device) => pattern.test(device.name)))
    .filter((device): device is CatalogueDevice => Boolean(device));
}
