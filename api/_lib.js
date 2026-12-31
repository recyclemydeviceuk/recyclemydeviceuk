// Shared by the functions in this folder.
import { readFile } from 'node:fs/promises';
import { getCache, waitUntil } from '@vercel/functions';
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
/** The articles as they were at the last build, by the last part of their address. */
export const savedArticles = once(() => readBuild('articles.json').then(JSON.parse, () => ({})));

// ---------------------------------------------------------------- Memory that outlives one visit

/** What was promised, or null when it takes too long. */
const within = (promise, ms) => {
  let timer;
  return Promise.race([promise, new Promise((resolve) => (timer = setTimeout(resolve, ms, null)))]).finally(() => clearTimeout(timer));
};

// Vercel's shared cache. It is only a safety net, so any trouble with it is ignored.
const DAY = 86_400;
export async function recall(key) {
  try {
    return (await within(getCache({ namespace: 'rmd1' }).get(key), 1000)) ?? null;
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
const RETRY = 20_000; // how long to wait before asking an API that didn't answer again
const GOOD = 2 * DAY * 1000; // how long the last answer will do while waiting for a new one (api/wake.js gets one daily)
const PATIENCE = 1_500; // the longest a page waits for a new answer when the last one is still good
const LIMIT = 6_000; // and when it isn't
let current = null; // { api, site }
let latest = null; // what the API said last
let asking = null; // { since, answer } while we wait for it
let failedAt = 0;

/** Asks the API for everything. It carries on after the page is sent, so the next page has the answer. */
function ask(changedAt) {
  if (asking && asking.since > changedAt) return asking;
  if (Date.now() - failedAt < RETRY) return null;
  const mine = { since: Date.now() };
  mine.answer = fetchSite(25_000)
    .then(
      (api) => {
        failedAt = 0;
        if (!latest || api.fetchedAt > latest.fetchedAt) {
          latest = api;
          waitUntil(remember('site', api));
        }
        return api;
      },
      (error) => {
        failedAt = Date.now();
        console.warn('The API didn’t answer, so using what it said last:', error.message);
        return null;
      },
    )
    .finally(() => {
      if (asking === mine) asking = null;
    });
  asking = mine;
  waitUntil(mine.answer);
  return mine;
}

/**
 * Everything the pages are made from. The API sleeps when it is quiet and takes a minute to wake. Google often comes
 * at such times and visits less when pages are slow, so a page doesn't wait for it: the last answer is used, unless
 * something was saved in a panel since. Without that there is the copy from the last build.
 *
 * `upToDate` is false when the API hasn't confirmed this lately: a page made since then could exist without us knowing.
 * Ask with `patient` to wait for it.
 */
export async function getSite({ patient = false } = {}) {
  const changedAt = Number(await recall('changed')) || 0; // set by api/refresh.js after a save in the panel
  const isNew = (api, ms) => api.fetchedAt > changedAt && Date.now() - api.fetchedAt < ms;
  if (current && isNew(current.api, FRESH)) return { site: current.site, upToDate: true };

  const known = [current?.api, latest, await recall('site'), await savedSite()].filter(Boolean);
  let api = known.sort((a, b) => b.fetchedAt - a.fetchedAt)[0];
  if (!isNew(api, FRESH)) {
    const asked = ask(changedAt);
    // Counted from when it was asked, so only the first page waits and the ones after it don't
    const wait = asked ? asked.since + (isNew(api, GOOD) && !patient ? PATIENCE : LIMIT) - Date.now() : 0;
    const news = wait > 0 ? await within(asked.answer, wait) : null;
    if (news && news.fetchedAt >= api.fetchedAt) api = news;
  }
  if (!current || api.fetchedAt > current.api.fetchedAt) current = { api, site: (await siteCode()).readSite(api, await places()) };
  return { site: current.site, upToDate: isNew(current.api, 2 * FRESH) };
}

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
