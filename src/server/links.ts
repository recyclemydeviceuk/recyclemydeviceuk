import { BlogPost } from '../data/blog';
import { shortName } from '../seo/phones';
import { CatalogueDevice } from '../services/catalogue';

/** Which articles and phones belong together, worked out from the words in them. */

const FAMILY: Record<string, RegExp> = {
  Apple: /\biphones?\b/i,
  Samsung: /\b(samsung|galaxy)\b/i,
  Google: /\b(google )?pixel\b/i,
};
const familyOf = (brand = '') => FAMILY[brand] || new RegExp(`\\b${brand.replace(/[^\w ]/g, '') || '\\0'}\\b`, 'i');

/** How often each phone is named. "iPhone 15 Pro" counts for that phone only, not for the iPhone 15 as well. */
function mentions<T extends { name: string }>(text: string, devices: T[]): Map<T, number> {
  let rest = text.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\s+/g, ' ');
  const found = new Map<T, number>();
  [...devices]
    .sort((a, b) => b.name.length - a.name.length)
    .forEach((device) => {
      const name = shortName(device.name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      let count = 0;
      rest = rest.replace(new RegExp(`(?<![\\w])${name}(?![\\w+])`, 'gi'), () => {
        count += 1;
        return ' ';
      });
      if (count > 0) found.set(device, count);
    });
  return found;
}

/** Four phones for a page about nothing in particular: a mix of makers, different from page to page. */
export function mixedPhones(index: number, devices: CatalogueDevice[]): CatalogueDevice[] {
  const brands = [...new Set(devices.map((device) => device.brand.name))].map((name) => devices.filter((device) => device.brand.name === name));
  const chosen = [0, 1].flatMap((round) =>
    brands.map((list) => list[(index * (round ? 5 : 1) + round * Math.floor(list.length / 2)) % list.length]),
  );
  return [...new Set(chosen)].slice(0, 4);
}

/** The phones an article links to: the chosen ones, else the ones it names, else some from the maker it's about. */
export function phonesForArticle(article: { title: string; content: string; phones?: string[] }, devices: CatalogueDevice[]): CatalogueDevice[] {
  const chosen = (article.phones || []).map((id) => devices.find((device) => device._id === id)).filter((device): device is CatalogueDevice => Boolean(device));
  if (chosen.length > 0) return chosen.slice(0, 8);
  const named = [...mentions(`${article.title} ${article.title} ${article.content}`, devices)].sort((a, b) => b[1] - a[1]).map(([device]) => device);
  const maker = devices.filter((device) => familyOf(device.brand.name).test(article.title));
  const list = [...new Set([...named, ...maker])];
  return (list.length > 0 ? list : mixedPhones(article.title.length, devices)).slice(0, 4);
}

export type LinkedPost = BlogPost & { phones?: string[]; tags?: string[]; noindex?: boolean };

interface Subject {
  about: string;
  inTitle: Map<CatalogueDevice, number>;
  named: Map<CatalogueDevice, number>;
}
// Every phone's page asks about every article, so each article is only read once
const subjects = new WeakMap<LinkedPost, Subject>();
function subjectOf(post: LinkedPost, devices: CatalogueDevice[]): Subject {
  let subject = subjects.get(post);
  if (!subject) {
    const about = `${post.title} ${post.excerpt || ''} ${(post.tags || []).join(' ')}`;
    subject = { about, inTitle: mentions(post.title, devices), named: mentions(about, devices) };
    subjects.set(post, subject);
  }
  return subject;
}

/** The same list, starting somewhere else. Lists that show a few of many use it so that each one gets its turn. */
const startingAt = <T>(index: number, list: T[]) => (list.length > 0 ? [...list.slice(index % list.length), ...list.slice(0, index % list.length)] : list);

/** Articles worth reading next to a phone: ones that chose it, then ones that name it, then ones about its maker. */
export function articlesForPhone(device: CatalogueDevice, posts: LinkedPost[], devices: CatalogueDevice[]): LinkedPost[] {
  const family = familyOf(device.brand.name);
  const score = (post: LinkedPost) => {
    const { about, named, inTitle } = subjectOf(post, devices);
    if (post.phones?.includes(device._id)) return 4;
    if (inTitle.has(device)) return 3;
    if (named.has(device)) return 2;
    return family.test(about) ? 1 : 0;
  };
  const scored = posts.map((post) => ({ post, points: post.noindex ? 0 : score(post) })).filter(({ points }) => points > 0);
  return startingAt(devices.indexOf(device), scored)
    .sort((a, b) => b.points - a.points)
    .slice(0, 3)
    .map(({ post }) => post);
}

/** Articles to read after this one: the next ones in its category, then the next of the others. */
export function articlesAfter(article: { _id: string; category: string }, posts: LinkedPost[]): LinkedPost[] {
  const at = posts.findIndex((post) => post._id === article._id);
  const others = startingAt(at + 1, posts).filter((post) => post._id !== article._id && !post.noindex);
  return [...others.filter((post) => post.category === article.category), ...others.filter((post) => post.category !== article.category)].slice(0, 3);
}
