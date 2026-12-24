import { BlogArticle, BlogPost, blogPath } from '../data/blog';
import { deviceImage } from '../data/deviceImages';
import { ApiFaq, groupFaqs } from '../data/faqs';
import { ConditionMeanings } from '../data/offer';
import { FIXED_PAGES } from '../seo/fixedPages';
import { guidePath, GUIDES, GUIDES_UPDATED } from '../seo/guides';
import { PhoneDetails, SiteInfo, SitePage } from '../seo/managed';
import { PageData } from '../seo/pageData';
import { phoneGroups, phoneMenu, phonePath, slugify } from '../seo/phones';
import { PlacePage } from '../seo/places';
import { ApiPricing, PriceList, toPriceList, topPrice } from '../seo/prices';
import { compareRecyclers } from '../seo/recyclers';
import { CatalogueDevice } from '../services/catalogue';
import { ReviewsData } from '../services/reviews';
import { articlesAfter, articlesForPhone, LinkedPost, mixedPhones, phonesForArticle } from './links';

/**
 * Every public page and what goes on it, worked out from what the API says right now. The build and the page function
 * (api/page.js) both use this, so a page made in the panel exists the moment it is saved.
 */

type SiteDevice = CatalogueDevice & PhoneDetails & { oldSlugs?: string[]; updatedAt?: string };
type SitePost = LinkedPost & { updatedAt?: string; canonical?: string; tags?: string[] };

/** What the API sends, see fetchSite in api/_lib.js. */
export interface ApiSite {
  devices: SiteDevice[];
  pricing: { deviceId: string; pricing: ApiPricing[] }[];
  posts: SitePost[];
  faqs: ApiFaq[];
  reviews: ReviewsData;
  pages?: SitePage[];
  conditions?: ConditionMeanings;
}

export interface Places {
  /** The day the local details were checked, for example 2026-12-16 */
  updated: string;
  pages: { path: string; place: PlacePage }[];
}

export interface Site {
  devices: SiteDevice[];
  /** The same phones with only what lists and tiles need. */
  catalogue: CatalogueDevice[];
  prices: Record<string, PriceList>;
  posts: SitePost[];
  faqs: ApiFaq[];
  reviews: ReviewsData;
  pages: SitePage[];
  places: Places;
  info: SiteInfo;
}

export type SitemapName = 'pages' | 'phones' | 'locations' | 'articles';

export interface Page {
  path: string;
  sitemap: SitemapName;
  data: PageData;
  lastmod?: string;
  image?: string;
  /** Not for Google: noindex, or another address gets the credit. */
  hidden?: boolean;
}

const keep = <T extends object, K extends keyof T>(item: T, keys: K[]) =>
  Object.fromEntries(keys.filter((key) => item[key] !== undefined && item[key] !== '').map((key) => [key, item[key]])) as Pick<T, K>;

const day = (date?: string) => date?.slice(0, 10);
/** The newest day anything in these lists changed. */
const latest = (...lists: { updatedAt?: string; publishedAt?: string }[][]) =>
  day(lists.flat().map(({ updatedAt, publishedAt }) => updatedAt || publishedAt || '').sort().pop()) || undefined;
/** The day our own words on a page last changed. */
const ownWords = (path: string) => FIXED_PAGES.find((page) => page.path === path)?.updated;
const MONTHS = 'January February March April May June July August September October November December'.split(' ');
const longDate = (iso: string) => {
  const [year, month, date] = iso.split('-').map(Number);
  return `${date} ${MONTHS[month - 1]} ${year}`;
};

const POST_KEYS: (keyof SitePost)[] = ['_id', 'title', 'slug', 'excerpt', 'category', 'image', 'imageAlt', 'publishedAt', 'readTime', 'author', 'featured'];
const listed = (posts: SitePost[]) => posts.map((post) => keep(post, POST_KEYS) as BlogPost);

function toCatalogue(device: SiteDevice): CatalogueDevice {
  const { slug, ...rest } = keep(device, ['_id', 'name', 'slug', 'heading', 'image', 'imageAlt', 'category', 'storageOptions', 'conditionOptions']);
  return {
    ...rest,
    ...(slug && slug !== slugify(device.name) && { slug }),
    brand: { _id: device.brand._id, name: device.brand.name },
  };
}

/** Is this page kept out of Google, or giving its credit to another address? */
const isHidden = (path: string, seo: SitePage['seo'] = {}) => Boolean(seo.noindex || (seo.canonical && seo.canonical.replace(/^https:\/\/www\.recyclemydevice\.co\.uk(?=\/)/, '') !== path));

export function readSite(api: ApiSite, places: Places): Site {
  const pages = api.pages || [];
  const catalogue = api.devices.map(toCatalogue);
  return {
    devices: api.devices,
    catalogue,
    prices: Object.fromEntries(api.pricing.map(({ deviceId, pricing }) => [deviceId, toPriceList(pricing)])),
    posts: api.posts,
    faqs: api.faqs,
    reviews: api.reviews,
    pages,
    places,
    info: {
      ...(api.conditions && { conditions: api.conditions }),
      menu: phoneMenu(catalogue),
      pages: pages.filter(({ kind, path, seo }) => kind === 'landing' && !isHidden(path, seo)).map(({ path, name }) => ({ to: path, label: name })),
      headings: Object.fromEntries(pages.filter(({ heading, kind }) => heading && kind === 'existing').map(({ path, heading }) => [path, heading as string])),
    },
  };
}

const FIXED_PATHS = FIXED_PAGES.map(({ path }) => path);
const GUIDE_PATHS = GUIDES.map(({ slug }) => guidePath(slug));

/** A page the website always has, before the team's changes. */
function ownPage(path: string, site: Site): Page | null {
  const { catalogue: devices, posts } = site;
  const page = (sitemap: SitemapName, data: Omit<PageData, 'path'> = {}, more: Partial<Page> = {}): Page => ({ path, sitemap, data: { path, ...data }, ...more });

  if (path === '/') return page('pages', { devices, reviews: { ...site.reviews, reviews: site.reviews.reviews.slice(0, 30) } }, { lastmod: latest(site.devices, posts) });
  if (path === '/sell-your-phone') return page('pages', { devices }, { lastmod: latest(site.devices) });
  if (path === '/faqs') return page('pages', site.faqs.length > 0 ? { faqs: groupFaqs(site.faqs) } : {}, { lastmod: ownWords(path) });
  if (path === '/blog') return page('articles', { posts: listed(posts) }, { hidden: posts.length === 0, lastmod: latest(posts) });
  if (path === '/guides' || GUIDE_PATHS.includes(path)) return page('pages', {}, { lastmod: GUIDES_UPDATED });
  if (FIXED_PATHS.includes(path)) return page('pages', {}, { lastmod: ownWords(path) });

  if (path.startsWith('/sell/')) {
    const slug = path.slice(6);
    const group = phoneGroups(devices).find((candidate) => candidate.slug === slug);
    if (!group) return null;
    const inGroup = devices.filter(group.matches).map(({ _id }) => _id);
    return page('phones', { devices }, { lastmod: latest(site.devices.filter(({ _id }) => inGroup.includes(_id))) });
  }

  if (path.startsWith('/sell-my-phone')) {
    const index = site.places.pages.findIndex((entry) => entry.path === path);
    if (index < 0) return null;
    const { place } = site.places.pages[index];
    const { updated } = site.places;
    return page('locations', { place, updated: longDate(updated), devices: place.kind === 'hub' ? [] : mixedPhones(index, devices) }, { lastmod: updated });
  }
  return null;
}

function phonePage(device: SiteDevice, site: Site): Page {
  const { catalogue, posts } = site;
  const path = phonePath(device);
  const phone = catalogue.find(({ _id }) => _id === device._id) as CatalogueDevice;
  const details = keep(device, ['heading', 'description', 'content', 'imageAlt', 'gallery', 'specs', 'faqs', 'related', 'links', 'seo']);
  return {
    path,
    sitemap: 'phones',
    data: { path, devices: catalogue, details, posts: listed(articlesForPhone(phone, posts, catalogue)) },
    lastmod: day(device.updatedAt),
    image: deviceImage(device.image),
    hidden: isHidden(path, device.seo),
  };
}

function landingPage(managed: SitePage, site: Site): Page {
  const { path, blocks = [] } = managed;
  const devices = phonesFor(managed, site.catalogue, site.prices);
  return {
    path,
    sitemap: 'pages',
    data: {
      path,
      managed,
      devices,
      ...(blocks.includes('recyclers') && { recyclers: compareRecyclers(managed.brand ? devices : site.catalogue, site.prices) }),
      ...(blocks.includes('articles') && { posts: listed(site.posts.filter((post) => !post.noindex).slice(0, 3)) }),
    },
    lastmod: day(managed.updatedAt),
    image: managed.image,
    hidden: isHidden(path, managed.seo),
  };
}

/** The phones a landing page shows: the chosen ones, else one maker's, else the ones people sell most, best paid first. */
export function phonesFor({ brand, phones = [] }: Pick<SitePage, 'brand' | 'phones'>, devices: CatalogueDevice[], prices: Record<string, PriceList>): CatalogueDevice[] {
  if (phones.length > 0) return phones.map((id) => devices.find(({ _id }) => _id === id)).filter((device): device is CatalogueDevice => Boolean(device));
  if (brand) return devices.filter((device) => device.brand.name === brand);
  const priced = devices.filter(({ _id }) => topPrice(prices[_id]) > 0).sort((a, b) => topPrice(prices[b._id]) - topPrice(prices[a._id]));
  const makers = [...new Set(priced.map((device) => device.brand.name))].map((name) => priced.filter((device) => device.brand.name === name));
  // Makers take turns, so the list isn't twelve of the same
  return Array.from({ length: 12 }, (_, index) => makers[index % makers.length]?.[Math.floor(index / makers.length)]).filter(Boolean);
}

/** The page at an address, where it has moved to, or null when there isn't one. Articles are handled by articlePage. */
export function findPage(path: string, site: Site): Page | { moved: string } | null {
  if (path.startsWith('/sell/')) {
    const slug = path.slice(6);
    const device = site.devices.find((phone) => phonePath(phone) === path);
    if (device) return phonePage(device, site);
    const before = site.devices.find((phone) => phone.oldSlugs?.includes(slug));
    if (before) return { moved: phonePath(before) };
  }
  if (path.startsWith('/phone/')) {
    // Phones' first addresses used their database id
    const device = site.devices.find(({ _id }) => _id === path.slice(7));
    return device ? { moved: phonePath(device) } : null;
  }
  const landing = site.pages.find((page) => page.kind === 'landing' && page.path === path);
  if (landing) return landingPage(landing, site);

  const page = ownPage(path, site);
  if (page) {
    const managed = site.pages.find((candidate) => candidate.kind === 'existing' && candidate.path === path);
    if (!managed) return page;
    const changed = day(managed.updatedAt) || '';
    return {
      ...page,
      data: { ...page.data, managed },
      hidden: page.hidden || isHidden(path, managed.seo),
      lastmod: page.lastmod && page.lastmod > changed ? page.lastmod : changed || page.lastmod,
    };
  }
  const moved = site.pages.find((candidate) => candidate.kind === 'landing' && candidate.oldPaths?.includes(path));
  return moved ? { moved: moved.path } : null;
}

/** An article, with the phones and articles it links to. */
export function articlePage(article: BlogArticle & { phones?: string[] }, site: Site): Page {
  const path = blogPath(article);
  return {
    path,
    sitemap: 'articles',
    data: { path, article, phones: phonesForArticle(article, site.catalogue), posts: listed(articlesAfter(article, site.posts)) },
    lastmod: day(article.updatedAt || article.publishedAt),
    image: article.image,
    hidden: isHidden(path, article),
  };
}

/** Every address except the articles'. */
export function allPaths(site: Site): string[] {
  return [
    ...FIXED_PATHS,
    ...GUIDE_PATHS,
    ...site.pages.filter(({ kind }) => kind === 'landing').map(({ path }) => path),
    ...phoneGroups(site.catalogue).map(({ slug }) => `/sell/${slug}`),
    ...site.devices.map((device) => phonePath(device)),
    ...site.places.pages.map(({ path }) => path),
  ];
}

/** What belongs in one of the sitemaps. */
export function sitemapPages(name: SitemapName, site: Site): Pick<Page, 'path' | 'lastmod' | 'image'>[] {
  const pages = allPaths(site)
    .filter((path) => (name === 'locations' ? path.startsWith('/sell-my-phone') : name === 'phones' ? path.startsWith('/sell/') : !path.startsWith('/sell/') && !path.startsWith('/sell-my-phone')))
    .map((path) => findPage(path, site))
    .filter((page): page is Page => page !== null && 'path' in page && page.sitemap === name && !page.hidden);
  if (name !== 'articles') return pages;
  const articles = site.posts
    .filter((post) => !isHidden(blogPath(post), post))
    .map((post) => ({ path: blogPath(post), lastmod: day(post.updatedAt || post.publishedAt), image: post.image }));
  return [...pages, ...articles];
}
