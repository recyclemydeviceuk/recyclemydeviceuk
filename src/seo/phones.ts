/** Addresses and groupings for phone pages. Groups are worked out from the phone's name. */

interface NamedPhone {
  name: string;
  /** Only when the panel gave the phone an address that isn't simply its name. */
  slug?: string;
  brand?: { name?: string };
}

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/\+/g, ' plus')
    .replace(/&/g, ' and ')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const phoneSlug = (phone: { name: string; slug?: string }) => phone.slug || slugify(phone.name);
export const phonePath = (phone: { name: string; slug?: string }) => `/sell/${phoneSlug(phone)}`;

export const shortName = (name: string) => name.replace(/^Samsung /, '');

/** The title a phone's page has unless the panel gives it another. */
export const phoneTitle = (name: string) => `Sell My ${shortName(name)} | Compare UK Offers`;

/** "an iPhone 15", "a Galaxy S24" */
export const withArticle = (name: string) => `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name}`;

export interface PhoneGroup {
  slug: string;
  /** "iPhone 17 series" */
  name: string;
  brand: string;
  kind: 'brand' | 'series';
  matches: (phone: NamedPhone) => boolean;
}

const BRAND_GROUPS: Record<string, { slug: string; name: string }> = {
  Apple: { slug: 'iphone', name: 'iPhone' },
  Samsung: { slug: 'samsung-galaxy', name: 'Samsung Galaxy' },
  Google: { slug: 'google-pixel', name: 'Google Pixel' },
};

/** The page that lists every phone from one maker. */
export const brandPath = (brand: string) => `/sell/${BRAND_GROUPS[brand]?.slug || slugify(brand)}`;

function seriesName(name: string): string | null {
  const iphone = name.match(/^iPhone (\d+)/);
  if (iphone) return `iPhone ${iphone[1]} series`;
  const galaxyS = name.match(/^Samsung Galaxy S(\d+)/);
  if (galaxyS) return `Samsung Galaxy S${galaxyS[1]} series`;
  const galaxyRange = name.match(/^Samsung Galaxy (Z Fold|Z Flip|Note)/);
  if (galaxyRange) return `Samsung Galaxy ${galaxyRange[1]} series`;
  const pixel = name.match(/^Google Pixel (\d+)/);
  return pixel ? `Google Pixel ${pixel[1]} series` : null;
}

/** Brand and series pages for a list of phones, in the order the phones appear. */
export function phoneGroups(phones: NamedPhone[]): PhoneGroup[] {
  const known = Object.keys(BRAND_GROUPS);
  const place = (brand: string) => (known.includes(brand) ? known.indexOf(brand) : known.length);
  const brands = [...new Set(phones.map((phone) => phone.brand?.name).filter((name): name is string => Boolean(name)))].sort((a, b) => place(a) - place(b));
  const series = new Map<string, string>();
  phones.forEach((phone) => {
    const name = seriesName(phone.name);
    if (name && !series.has(name)) series.set(name, phone.brand?.name || '');
  });

  return [
    ...brands.map((brand) => ({
      slug: BRAND_GROUPS[brand]?.slug || slugify(brand),
      name: BRAND_GROUPS[brand]?.name || brand,
      brand,
      kind: 'brand' as const,
      matches: (phone: NamedPhone) => phone.brand?.name === brand,
    })),
    ...[...series].map(([name, brand]) => ({
      slug: slugify(name),
      name,
      brand,
      kind: 'series' as const,
      matches: (phone: NamedPhone) => seriesName(phone.name) === name,
    })),
  ];
}

export function seriesOf(phone: NamedPhone, phones: NamedPhone[]) {
  return phoneGroups(phones).find((group) => group.kind === 'series' && group.matches(phone)) || null;
}

const FEWEST = 4;

/**
 * Phones to link to from a phone's page: the ones chosen in the panel, then the same series, then the matching model
 * from the years either side (an iPhone 15 gets the iPhone 16), then others from the same maker. A maker with only a
 * few phones borrows the newest from the others, so there are always some to look at.
 */
export function relatedPhones<T extends NamedPhone & { _id: string }>(phone: T, phones: T[], chosen: string[] = [], count = 8): T[] {
  const series = seriesOf(phone, phones);
  const number = phone.name.match(/\d+/)?.[0];
  const byName = (name: string) => phones.find((other) => other.name === name);
  const makers = phones.filter((other) => other.brand?.name === phone.brand?.name);
  const at = makers.findIndex((other) => other._id === phone._id);
  const nearest = [...makers].sort((a, b) => Math.abs(makers.indexOf(a) - at) - Math.abs(makers.indexOf(b) - at));

  const list = [
    ...chosen.map((id) => phones.find((other) => other._id === id)),
    ...(series ? phones.filter(series.matches) : []),
    ...(number ? [1, -1, 2, -2].map((step) => byName(phone.name.replace(number, String(Number(number) + step)))) : []),
    ...nearest,
  ];
  const others = (items: (T | undefined)[]) => [...new Set(items)].filter((other): other is T => Boolean(other) && other?._id !== phone._id);
  const found = others(list).slice(0, count);
  return found.length >= FEWEST ? found : others([...found, ...phones]).slice(0, FEWEST);
}

export interface MenuColumn {
  title: string;
  links: { to: string; label: string }[];
}

/** One menu column per maker: the full list first, then each series. */
export function phoneMenu(phones: NamedPhone[]): MenuColumn[] {
  const groups = phoneGroups(phones);
  return groups
    .filter((group) => group.kind === 'brand')
    .map((brand) => ({
      title: `Sell ${shortName(brand.name)}`,
      links: [
        { to: brandPath(brand.brand), label: 'All models' },
        ...groups
          .filter((group) => group.kind === 'series' && group.brand === brand.brand)
          .map((series) => ({ to: `/sell/${series.slug}`, label: shortName(series.name).replace(/ series$/, '') })),
      ],
    }));
}
