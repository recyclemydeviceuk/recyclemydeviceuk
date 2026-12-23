import { useEffect, useState } from 'react';
import { deviceAPI } from './api';
import { ApiResult } from './apiTypes';

export interface CatalogueDevice {
  _id: string;
  name: string;
  /** Its page's address. Left out when it's simply the name. */
  slug?: string;
  /** The page's main heading, when the panel has its own. */
  heading?: string;
  image: string;
  /** What the picture shows. Left out when it's simply the phone's name. */
  imageAlt?: string;
  brand: { _id: string; name: string };
  category?: string;
  storageOptions?: string[];
  conditionOptions?: string[];
  networkOptions?: string[];
}

let catalogue: Promise<CatalogueDevice[]> | null = null;

/** The full phone list, fetched once and shared by every homepage section. */
export function getCatalogue(): Promise<CatalogueDevice[]> {
  if (!catalogue) {
    catalogue = deviceAPI
      .getAllDevices({ limit: 500 })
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

/** The phone list, starting with the one built into the page when there is one. */
export function useCatalogue(built?: CatalogueDevice[]) {
  const [fetched, setFetched] = useState<CatalogueDevice[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (built) return;
    let cancelled = false;
    getCatalogue()
      .then((devices) => !cancelled && setFetched(devices))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [built]);

  return { devices: built || fetched, failed };
}

/** First phone whose name matches each pattern, skipping any the catalogue does not have. */
export function pickDevices(devices: CatalogueDevice[], patterns: RegExp[]): CatalogueDevice[] {
  return patterns
    .map((pattern) => devices.find((device) => pattern.test(device.name)))
    .filter((device): device is CatalogueDevice => Boolean(device));
}
