// Shared by the functions in this folder.
import { readFile } from 'node:fs/promises';
import { getCache } from '@vercel/functions';
import { fetchSite } from './_api.js';

// ---------------------------------------------------------------- What the build left for us

const buildFile = (name) => new URL(`../server-build/${name}`, import.meta.url);
const readBuild = (name) => readFile(buildFile(name), 'utf8');
const once = (work) => {
  let result;
  return () => (result ??= work());
};

/** The React site as code that runs here (src/entry-server.tsx). */
export const siteCode = once(async () => {
  const code = await import('../server-build/entry-server.js');
  await code.ready;
  return code;
});
export const pageTemplate = once(async () => JSON.parse(await readBuild('template.json')));
/** An empty page that the browser fills in by itself. Only needs a file, so it works when nothing else does. */
export const emptyPage = once(() => readBuild('app.html'));
const places = once(async () => JSON.parse(await readBuild('places.json')));
const savedSite = once(async () => JSON.parse(await readBuild('site.json')));

// ---------------------------------------------------------------- Memory that outlives one visit

// Vercel's shared cache. It is only a safety net, so any trouble with it is ignored.
const DAY = 86_400;
export async function recall(key) {
  try {
    return (await getCache({ namespace: 'rmd1' }).get(key)) ?? null;
  } catch {
    return null;
  }
}
export async function remember(key, value) {
  try {
    await getCache({ namespace: 'rmd1' }).set(key, value, { ttl: 30 * DAY });
  } catch (error) {
    console.warn('Shared cache:', error.message);
  }
}

const FRESH = 30_000; // how long one answer is used for
const RETRY = 20_000; // how long to wait before asking a sleeping API again
let current = null; // { api, site }
let failedAt = 0;

/**
 * Everything the pages are made from. The API sleeps when it is quiet and takes a minute to wake, so when it doesn't
 * answer, the last thing it said is used. Without that either, there is the copy from the last build.
 */
export async function getSite() {
  const changedAt = Number(await recall('changed')) || 0; // set by api/refresh.js after a save in the panel
  const age = current ? Date.now() - current.api.fetchedAt : Infinity;
  if (current && age < FRESH && current.api.fetchedAt > changedAt) return current.site;

  let api = null;
  if (Date.now() - failedAt > RETRY) {
    try {
      api = await fetchSite();
      failedAt = 0;
      await remember('site', api);
    } catch (error) {
      failedAt = Date.now();
      console.warn('The API didn’t answer, so using what it said last:', error.message);
    }
  }
  if (!api) {
    const known = [current?.api, await recall('site'), await savedSite()].filter(Boolean);
    api = known.sort((a, b) => b.fetchedAt - a.fetchedAt)[0];
  }
  if (current?.api !== api) current = { api, site: (await siteCode()).readSite(api, await places()) };
  return current.site;
}

/** False while the API is asleep: a page made since its last answer could exist without us knowing. */
export const knowsEveryPage = () => failedAt === 0;

// ---------------------------------------------------------------- Vercel's CDN

/** The label for one page's copies on the CDN. */
export const pageTag = (path) => `page-${path.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 200) || 'home'}`;

/**
 * Keeps a copy on the CDN for a few minutes. After that, visitors still get the copy straight away while a new one is
 * made. If making it fails, the old copy stays.
 */
export function keepOnCdn(response, tags, seconds = 300) {
  response.setHeader('Cache-Control', `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=${7 * DAY}, stale-if-error=${7 * DAY}`);
  response.setHeader('Vercel-Cache-Tag', ['site', ...tags].join(','));
}
