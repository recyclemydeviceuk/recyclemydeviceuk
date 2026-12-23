import { useEffect, useMemo, useState } from 'react';
import { FIXED_PAGES } from '../seo/fixedPages';
import { guidePath, GUIDES } from '../seo/guides';
import { phoneGroups, phonePath } from '../seo/phones';
import { adminAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';

export interface PanelPhone {
  _id: string;
  name: string;
  slug?: string;
  image?: string;
  status: string;
  brand?: { _id: string; name: string } | null;
}

export interface PageChoice {
  path: string;
  name: string;
  group: 'Website pages' | 'Landing pages' | 'Phone lists' | 'Guides' | 'Phones';
}

const readList = async <T,>(work: Promise<unknown>) => ((await work) as ApiResult<T[]>).data || [];

/** Every phone and every page on the website, for the panel's pickers and lists. */
export function useSitePages() {
  const [phones, setPhones] = useState<PanelPhone[] | null>(null);
  const [landing, setLanding] = useState<{ path: string; name: string; status: string }[]>([]);

  useEffect(() => {
    let cancelled = false;
    readList<PanelPhone>(adminAPI.devices.getAll({ limit: 1000 }))
      .then((list) => !cancelled && setPhones(list))
      .catch(() => !cancelled && setPhones([]));
    readList<{ path: string; name: string; status: string }>(adminAPI.pages.list({ kind: 'landing' }))
      .then((list) => !cancelled && setLanding(list))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const pages = useMemo<PageChoice[]>(() => {
    const shown = (phones || []).filter(({ status }) => status === 'active').map((phone) => ({ ...phone, brand: phone.brand || undefined }));
    return [
      ...FIXED_PAGES.map((page) => ({ ...page, group: 'Website pages' as const })),
      ...landing.filter(({ status }) => status === 'published').map(({ path, name }) => ({ path, name, group: 'Landing pages' as const })),
      ...phoneGroups(shown).map(({ slug, name }) => ({ path: `/sell/${slug}`, name: `Sell ${name}`, group: 'Phone lists' as const })),
      ...GUIDES.map(({ slug, title }) => ({ path: guidePath(slug), name: title, group: 'Guides' as const })),
      ...shown.map((phone) => ({ path: phonePath(phone), name: `Sell ${phone.name}`, group: 'Phones' as const })),
    ];
  }, [phones, landing]);

  return { phones, pages };
}
