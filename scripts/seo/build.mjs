/**
 * Builds the site and then writes a finished HTML file for every public page, so search engines (and anyone on a
 * slow phone) get the real content, title and links straight away. Run by `npm run build`.
 *
 *   1. Refresh seo-data/catalogue.json from the live API. If the API is asleep, the saved copy is used.
 *   2. Build the browser bundle into dist/ and a server bundle into .seo-build/.
 *   3. Render the pages, the sitemaps, robots.txt and the 404 page into dist/.
 *
 * The location pages need the data files written in step 3, so they only work after a build, not in `npm run dev`.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DIST = join(ROOT, 'dist');
const CATALOGUE = join(ROOT, 'seo-data/catalogue.json');
const API = (process.env.VITE_API_BASE_URL || process.env.BACKEND_URL || 'https://recyclemydeviceuk-backend.onrender.com')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api$/, '');

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const today = new Date().toISOString().slice(0, 10);

function write(file, content) {
  const path = join(DIST, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

// ---------------------------------------------------------------- 1. Phones, prices and articles

async function get(path) {
  // The API sleeps when it is quiet and can take most of a minute to wake up
  const response = await fetch(`${API}/api${path}`, { signal: AbortSignal.timeout(75_000) });
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  const body = await response.json();
  if (!body.success) throw new Error(`${path} answered without success`);
  return body.data;
}

const pick = (item, keys) => Object.fromEntries(keys.filter((key) => item[key] !== undefined).map((key) => [key, item[key]]));

const POST_KEYS = ['_id', 'title', 'slug', 'excerpt', 'category', 'image', 'imageAlt', 'publishedAt', 'readTime', 'author', 'featured'];

async function refreshCatalogue() {
  const saved = readJson(CATALOGUE);
  try {
    const [devices, pricing, posts, faqs, reviews] = await Promise.all([
      get('/customer/devices?limit=1000'),
      get('/customer/pricing'),
      get('/customer/blogs?limit=500'),
      get('/customer/faqs'),
      get('/customer/reviews?limit=12'),
    ]);
    if (devices.length === 0 || pricing.length === 0) throw new Error('no phones or prices came back');

    const fresh = {
      devices: devices
        .filter((device) => device.brand?.name && device.name)
        .map((device) => ({
          ...pick(device, ['_id', 'name', 'image', 'category', 'storageOptions', 'conditionOptions', 'networkOptions']),
          brand: pick(device.brand, ['_id', 'name']),
        })),
      // Only public details are kept: no recycler emails or phone numbers
      pricing: pricing.map(({ deviceId, pricing: list }) => ({
        deviceId,
        pricing: list.map(({ recycler, storagePricing, networksOff }) => ({
          recycler: pick(recycler, ['id', 'name', 'city', 'logo', 'usps', 'score']),
          storagePricing,
          ...(networksOff?.length && { networksOff }),
        })),
      })),
      posts: posts.map((post) => pick(post, POST_KEYS)),
      faqs: faqs.map((faq) => pick(faq, ['category', 'question', 'answer'])),
      reviews,
    };
    const { updated, ...before } = saved;
    const differs = (...keys) => keys.some((key) => JSON.stringify(before[key]) !== JSON.stringify(fresh[key]));
    const changed = differs(...Object.keys(fresh));
    // The phone pages give this date to Google, so only a change on those pages moves it
    const next = { updated: differs('devices', 'pricing') ? today : updated, ...fresh };
    if (changed) writeFileSync(CATALOGUE, `${JSON.stringify(next, null, 1)}\n`);
    console.log(`Phones and prices: ${fresh.devices.length} phones from the live API${changed ? '' : ' (no changes)'}`);
    return next;
  } catch (error) {
    console.warn(`Phones and prices: using the copy saved on ${saved.updated}, because ${error.message}`);
    return saved;
  }
}

// ---------------------------------------------------------------- 2. Location pages

const MONTHS = 'January February March April May June July August September October November December'.split(' ');
const longDate = (iso) => {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
};

function miles(a, b) {
  const rad = (degrees) => (degrees * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

function placePages({ regions, counties, towns }, recyclers) {
  const link = ({ slug, name }) => ({ slug, name });
  const byName = (a, b) => a.name.localeCompare(b.name, 'en');
  const bySlug = new Map([...regions, ...counties, ...towns].map((place) => [place.slug, place]));
  const biggest = (list) => [...list].sort((a, b) => b.pop - a.pop);
  const inRegion = (slug) => towns.filter((town) => town.region === slug);
  const inCounty = (slug) => towns.filter((town) => town.county === slug);
  const located = recyclers
    .map((recycler) => ({ recycler, at: biggest(towns.filter((town) => town.name === recycler.city))[0] }))
    .filter(({ at }) => at);
  const townLinks = (list) => [...list].sort(byName).map((town) => ({ ...link(town), branches: town.branchCount }));
  const countiesIn = (slug) =>
    counties
      .filter((county) => county.region === slug)
      .sort(byName)
      .map((county) => ({ ...link(county), towns: inCounty(county.slug).length }));

  return [
    {
      kind: 'hub',
      towns: towns.length,
      all: [...towns].sort(byName).map((town) => [town.slug, town.name, bySlug.get(town.county || town.region).name]),
      regions: regions.map((region) => ({
        ...link(region),
        towns: inRegion(region.slug).length,
        counties: countiesIn(region.slug).map(link),
        biggest: biggest(inRegion(region.slug)).slice(0, 8).map(link),
      })),
    },
    ...regions.map((region) => ({
      kind: 'region',
      ...link(region),
      region: link(region),
      counties: countiesIn(region.slug),
      towns: townLinks(inRegion(region.slug)),
      siblings: regions.filter((other) => other !== region).map(link),
    })),
    ...counties.map((county) => ({
      kind: 'county',
      ...link(county),
      region: link(bySlug.get(county.region)),
      counties: [],
      towns: townLinks(inCounty(county.slug)),
      siblings: counties.filter((other) => other !== county && other.region === county.region).sort(byName).map(link),
    })),
    ...towns.map((town) => ({
      kind: 'town',
      ...link(town),
      label: town.ambiguous ? `${town.name}, ${bySlug.get(town.county || town.region).name}` : town.name,
      county: town.county ? link(bySlug.get(town.county)) : null,
      region: link(bySlug.get(town.region)),
      council: town.council,
      outcodes: town.outcodes,
      branchCount: town.branchCount,
      branches: town.branches,
      centres: town.centres,
      near: town.near.map(([slug, distance]) => ({ ...link(bySlug.get(slug)), miles: distance })),
      recyclers: located.map(({ recycler, at }) => ({ name: recycler.name, city: recycler.city, miles: Math.round(miles(town, at)) })),
    })),
  ];
}

/** Four phones for a page: two of each main maker, different from page to page so every phone gets linked to. */
function phonesFor(index, devices) {
  const brands = [...new Set(devices.map((device) => device.brand.name))].map((name) =>
    devices.filter((device) => device.brand.name === name),
  );
  const chosen = [0, 1].flatMap((round) =>
    brands.map((list) => list[(index * (round ? 5 : 1) + round * Math.floor(list.length / 2)) % list.length]),
  );
  return [...new Set(chosen)].slice(0, 4);
}

// ---------------------------------------------------------------- 3. Pages

function sitemap(entries) {
  const rows = entries.map(
    ({ url, lastmod, image }) =>
      `  <url><loc>${url}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${image ? `<image:image><image:loc>${image}</image:loc></image:image>` : ''}</url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rows.join('\n')}
</urlset>
`;
}

const catalogue = await refreshCatalogue();
const { devices } = catalogue;
writeFileSync(
  join(ROOT, 'src/data/phoneNames.json'),
  `[\n${devices.map(({ name, brand }) => `  ${JSON.stringify({ name, brand: { name: brand.name } })}`).join(',\n')}\n]\n`,
);

const serverDir = join(ROOT, '.seo-build');
await build({ root: ROOT, logLevel: 'warn' });
await build({
  root: ROOT,
  logLevel: 'warn',
  build: { ssr: 'src/entry-server.tsx', outDir: serverDir, emptyOutDir: true, copyPublicDir: false },
});
const server = await import(pathToFileURL(join(serverDir, 'entry-server.js')).href);
const { absoluteUrl, SITE_URL } = server;

const prices = Object.fromEntries(catalogue.pricing.map(({ deviceId, pricing }) => [deviceId, server.toPriceList(pricing)]));
const recyclers = [...new Map(Object.values(prices).flat().map((recycler) => [recycler.id, recycler])).values()];
const places = readJson(join(ROOT, 'seo-data/places.json'));
const { posts, reviews } = catalogue;
const simplePages = ['/how-it-works', '/track-order', '/contact', '/become-a-seller', '/privacy-policy', '/terms-and-conditions'];

/** group: which sitemap the page is listed in. */
const pages = [
  { path: '/', group: 'pages', data: { devices, reviews: { ...reviews, reviews: reviews.reviews.slice(0, 12) } } },
  { path: '/sell-your-phone', group: 'pages', data: { devices } },
  ...simplePages.map((path) => ({ path, group: 'pages' })),
  { path: '/faqs', group: 'pages', data: catalogue.faqs.length > 0 ? { faqs: server.groupFaqs(catalogue.faqs) } : undefined },
  { path: '/reviews', group: 'pages', data: { reviews } },
  // The articles themselves come from api/article.js, so a new one is live as soon as it is published
  { path: '/blog', group: 'pages', data: { posts } },
  { path: '/guides', group: 'pages', lastmod: server.GUIDES_UPDATED },
  ...server.GUIDES.map((guide) => ({ path: server.guidePath(guide.slug), group: 'pages', lastmod: server.GUIDES_UPDATED })),
  ...server.phoneGroups(devices).map((group) => ({
    path: `/sell/${group.slug}`,
    group: 'phones',
    lastmod: catalogue.updated,
    data: { devices },
  })),
  ...devices.map((device) => ({
    path: server.phonePath(device),
    group: 'phones',
    lastmod: catalogue.updated,
    image: server.deviceImage(device.image),
    data: { devices },
  })),
  ...placePages(places, recyclers).map((place, index) => ({
    path: place.kind === 'hub' ? server.PLACES_PATH : server.placePath(place.slug),
    group: 'locations',
    lastmod: places.updated,
    data: { place, updated: longDate(places.updated), devices: place.kind === 'hub' ? [] : phonesFor(index, devices) },
    saveData: true, // these pages have no API to ask when someone clicks through to them
  })),
];

const template = readFileSync(join(DIST, 'index.html'), 'utf8');
const fill = (head, root, data) =>
  template
    .replace(/<!--head-->[\s\S]*<!--\/head-->/, () => head)
    .replace(
      '<div id="root"></div>',
      () => root + (data ? `\n    <script type="application/json" id="page-data">${server.scriptJson(data)}</script>` : ''),
    );

const problems = [];
const seen = { path: new Map(), title: new Map(), description: new Map() };
const links = new Map();
const maps = { pages: [], phones: [], locations: [] };

for (const page of pages) {
  // Note which price lists the page reads, so only those are saved inside it
  const used = new Set();
  const watched = new Proxy(prices, { get: (target, id) => (used.add(id), target[id]) });
  const usesPrices = Boolean(page.data?.devices);
  const { html, head, seo } = server.render(page.path, {
    path: page.path,
    ...page.data,
    ...(usesPrices && { prices: watched }),
  });

  const data = { path: page.path, ...page.data };
  if (usesPrices) data.prices = Object.fromEntries([...used].filter((id) => prices[id]).map((id) => [id, prices[id]]));
  write(
    page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`,
    fill(head, `<div id="root" data-path="${page.path}">${html}</div>`, page.data && data),
  );
  if (page.saveData) write(`data${page.path}.json`, JSON.stringify(data));

  for (const [key, value] of Object.entries({ path: page.path, title: seo.title, description: seo.description })) {
    if (seen[key].has(value)) problems.push(`${page.path} has the same ${key} as ${seen[key].get(value)}`);
    seen[key].set(value, page.path);
  }
  if (seo.path !== page.path) problems.push(`${page.path} says its address is ${seo.path}`);
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) if (!links.has(href)) links.set(href, page.path);

  if (!seo.noindex) {
    maps[page.group].push({
      url: absoluteUrl(page.path),
      lastmod: page.lastmod,
      image: page.image?.startsWith('/') ? `${SITE_URL}${page.image}` : undefined,
    });
  }
}

// Articles come from api/article.js, and the review form is a page only the browser draws
const servedLive = (href) => href === '/review' || posts.some((post) => server.blogPath(post) === href);
for (const [href, from] of links) if (!seen.path.has(href) && !servedLive(href)) problems.push(`${from} links to ${href}, which does not exist`);
for (const [name, slug] of [...server.FOOTER_REGIONS, ...server.FOOTER_CITIES]) {
  if (!seen.path.has(server.placePath(slug))) throw new Error(`The footer links to ${name}, but that page does not exist`);
}

// Addresses that do not exist get a real 404. App pages (basket, panels) start from an empty shell.
const missing = server.render('/404', null);
write('404.html', fill(missing.head, `<div id="root">${missing.html}</div>`));
write('app.html', fill('<title>Recycle My Device</title>', '<div id="root"></div>'));

// The header and footer that api/article.js puts around each article
const sample = { _id: 'sample', slug: 'sample', title: 'Sample', excerpt: 'Sample', content: '', category: '', publishedAt: '2026-01-01', readTime: 1 };
const articlePage = server.render('/blog/sample', { path: '/blog/sample', article: sample });
write(
  'article.html',
  fill('<!--article-head-->', `<div id="root">${articlePage.html.replace(/<main>[\s\S]*<\/main>/, '<!--article-main-->')}</div>\n    <!--article-data-->`),
);

for (const [name, entries] of Object.entries(maps)) write(`sitemap-${name}.xml`, sitemap(entries));
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...Object.keys(maps), 'articles']
  .map((name) => `  <sitemap><loc>${SITE_URL}/sitemap-${name}.xml</loc></sitemap>`)
  .join('\n')}
</sitemapindex>
`,
);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
rmSync(serverDir, { recursive: true, force: true });

const counts = Object.entries(maps).map(([name, list]) => `${list.length} ${name}`);
console.log(`Pages: ${pages.length} written (${counts.join(', ')} in the sitemaps)`);
if (problems.length > 0) {
  console.warn(`Worth a look:\n  ${problems.slice(0, 30).join('\n  ')}${problems.length > 30 ? `\n  and ${problems.length - 30} more` : ''}`);
}
