/** Addresses and groupings for phone pages. Everything is worked out from the phone's name. */

interface NamedPhone {
  name: string;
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

export const phonePath = (phone: { name: string }) => `/sell/${slugify(phone.name)}`;

export const shortName = (name: string) => name.replace(/^Samsung /, '');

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
};

/** The page that lists every phone from one maker. */
export const brandPath = (brand: string) => `/sell/${BRAND_GROUPS[brand]?.slug || slugify(brand)}`;

function seriesName(name: string): string | null {
  const iphone = name.match(/^iPhone (\d+)/);
  if (iphone) return `iPhone ${iphone[1]} series`;
  const galaxyS = name.match(/^Samsung Galaxy S(\d+)/);
  if (galaxyS) return `Samsung Galaxy S${galaxyS[1]} series`;
  const galaxyRange = name.match(/^Samsung Galaxy (Z Fold|Z Flip|Note)/);
  return galaxyRange ? `Samsung Galaxy ${galaxyRange[1]} series` : null;
}

/** Brand and series pages for a list of phones, in the order the phones appear. */
export function phoneGroups(phones: NamedPhone[]): PhoneGroup[] {
  const brands = [...new Set(phones.map((phone) => phone.brand?.name).filter((name): name is string => Boolean(name)))];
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

/** Same series first, then the matching model from the years before and after. */
export function relatedPhones<T extends NamedPhone>(phone: T, phones: T[]): T[] {
  const series = seriesOf(phone, phones);
  const siblings = series ? phones.filter((other) => other.name !== phone.name && series.matches(other)) : [];
  const number = phone.name.match(/\d+/)?.[0];
  const neighbours = number
    ? [-1, 1, -2, 2]
        .map((step) => phone.name.replace(number, String(Number(number) + step)))
        .map((name) => phones.find((other) => other.name === name))
        .filter((other): other is T => Boolean(other) && !siblings.includes(other as T))
    : [];
  return [...siblings, ...neighbours].slice(0, 8);
}
