/**
 * Builds the site. Run by `npm run build`.
 *
 *   1. Save what the live API says into seo-data/catalogue.json. If the API is asleep, the saved copy is used.
 *   2. Build the browser bundle into dist/, and the same React code for the server into server-build/.
 *   3. Draw every page once to check it: no missing titles, no repeated ones and no dead links.
 *
 * Pages aren't saved as files. api/page.js draws them from live data when they are asked for and Vercel's CDN keeps
 * copies, so what is changed in the panel is on the website without another build.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';
import { askApi, fetchSite } from '../../api/_api.js';
import { placePages } from './places.mjs';
import { splitStyles } from './styles.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DIST = join(ROOT, 'dist');
const SERVER = join(ROOT, 'server-build');
const CATALOGUE = join(ROOT, 'seo-data/catalogue.json');

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

// ---------------------------------------------------------------- 1. Phones, prices, articles and pages

async function latestSite() {
  const saved = readJson(CATALOGUE);
  try {
    // The API sleeps when it is quiet and can take most of a minute to wake up
    const { fetchedAt, ...fresh } = await fetchSite(75_000);
    const changed = JSON.stringify({ ...saved, updated: 0 }) !== JSON.stringify({ updated: 0, ...fresh });
    if (changed) writeFileSync(CATALOGUE, `${JSON.stringify({ updated: new Date(fetchedAt).toISOString().slice(0, 10), ...fresh }, null, 1)}\n`);
    console.log(`Phones and prices: ${fresh.devices.length} phones from the live API${changed ? '' : ' (no changes)'}`);
    return { fetchedAt, ...fresh };
  } catch (error) {
    console.warn(`Phones and prices: using the copy saved on ${saved.updated}, because ${error.message}`);
    return { ...saved, fetchedAt: Date.parse(saved.updated) };
  }
}

const api = await latestSite();
writeFileSync(
  join(ROOT, 'src/data/phoneNames.json'),
  `[\n${api.devices.map(({ name, brand }) => `  ${JSON.stringify({ name, brand: { name: brand.name } })}`).join(',\n')}\n]\n`,
);

// ---------------------------------------------------------------- 2. Bundles

// Each public page's code is its own file (src/pages/publicPages.tsx). What two or more of them use goes together in one
// more file, instead of dozens of tiny ones. The panels are left out, because shoppers never open them.
const forPanels = /\/src\/(pages\/(admin|recycler|Admin)|components\/(panel|recycler)\/)/;
const shared = (id, { getModuleInfo }) => {
  if (/\/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'react'; // stays the same between releases
  if (/\/node_modules\/(lucide-react|axios)\//.test(id)) return 'shared';
  if (!/\/src\/(components|data|hooks|seo|services)\//.test(id) || forPanels.test(id)) return undefined;
  return getModuleInfo(id).importers.filter((user) => !forPanels.test(user)).length > 1 ? 'shared' : undefined;
};
await build({ root: ROOT, logLevel: 'warn', build: { manifest: 'manifest.json', rollupOptions: { output: { manualChunks: shared } } } });
await build({
  root: ROOT,
  logLevel: 'warn',
  build: { ssr: 'src/entry-server.tsx', outDir: SERVER, emptyOutDir: true, copyPublicDir: false, rollupOptions: { output: { inlineDynamicImports: true } } },
  ssr: { noExternal: true }, // everything in one place, so the function needs no node_modules
  define: { 'process.env.NODE_ENV': '"production"' },
});

const places = readJson(join(ROOT, 'seo-data/places.json'));
const recyclers = [...new Map(api.pricing.flatMap(({ pricing }) => pricing.map(({ recycler }) => [recycler.id, recycler]))).values()];
const code = await import(pathToFileURL(join(SERVER, 'entry-server.js')).href);
await code.ready;
const { SITE_URL } = code;
const placeData = {
  updated: places.updated,
  pages: placePages(places, recyclers).map((place) => ({ path: place.kind === 'hub' ? code.PLACES_PATH : code.placePath(place.slug), place })),
};

const saveForServer = (file, content) => writeFileSync(join(SERVER, file), content);
// There must be no index.html in dist/: Vercel would send it instead of asking api/page.js for the home page
const html = readFileSync(join(DIST, 'index.html'), 'utf8');
rmSync(join(DIST, 'index.html'));
const [, stylesheet] = html.match(/<link rel="stylesheet"[^>]*href="([^"]+)"/);

/** The files a page's code is in, without the ones every page has. */
const manifest = readJson(join(DIST, 'manifest.json'));
rmSync(join(DIST, 'manifest.json'));
const filesOf = (name, seen = new Set()) => {
  if (seen.has(name)) return seen;
  seen.add(name);
  (manifest[name].imports || []).forEach((each) => filesOf(each, seen));
  return seen;
};
const everywhere = filesOf('index.html');
const scripts = Object.fromEntries(
  Object.keys(manifest)
    .filter((name) => /^src\/pages\/\w+\.tsx$/.test(name))
    .map((name) => [name, [...filesOf(name)].filter((each) => !everywhere.has(each)).map((each) => manifest[each].file)]),
);
const template = { html, scripts, styles: splitStyles(readFileSync(join(DIST, stylesheet), 'utf8')) };
saveForServer('template.json', JSON.stringify(template));
saveForServer('places.json', JSON.stringify(placeData));
saveForServer('site.json', JSON.stringify(api));
// Articles are read one by one, so without these an article nobody has opened yet would fail while the API sleeps
const articles = await Promise.all(
  api.posts.map(async ({ slug }) => [slug, (await askApi(`/customer/blogs/${encodeURIComponent(slug)}?count=no`, { timeout: 20_000 }).catch(() => null))?.data]),
);
const savedArticles = articles.filter(([, article]) => article);
if (savedArticles.length < articles.length) console.warn(`${articles.length - savedArticles.length} articles couldn't be saved for when the API sleeps`);
saveForServer('articles.json', JSON.stringify(Object.fromEntries(savedArticles)));
saveForServer('app.html', code.drawEmpty(template));

// ---------------------------------------------------------------- 3. Checks

const site = code.readSite(api, placeData);
const problems = [];
const seen = { path: new Map(), title: new Map(), description: new Map() };
const links = new Map();
const counts = {};

for (const path of code.allPaths(site)) {
  const page = code.findPage(path, site);
  if (!page?.path) throw new Error(`${path} is listed but has no page`);
  const { body, seo } = code.draw(page, site, template);
  counts[page.sitemap] = (counts[page.sitemap] || 0) + 1;

  for (const [key, value] of Object.entries({ path, title: seo.title, description: seo.description })) {
    if (seen[key].has(value)) problems.push(`${path} has the same ${key} as ${seen[key].get(value)}`);
    seen[key].set(value, path);
  }
  if (seo.path !== path) problems.push(`${path} says its address is ${seo.path}`);
  for (const [, href] of body.matchAll(/href="(\/[^"#?]*)/g)) if (!links.has(href)) links.set(href, path);
}

// Articles are drawn from the API one by one, and the review form is a page only the browser draws
const elsewhere = new Set(['/review', ...site.posts.map((post) => code.blogPath(post))]);
for (const [href, from] of links) {
  if (!seen.path.has(href) && !elsewhere.has(href) && !code.findPage(href, site)) problems.push(`${from} links to ${href}, which does not exist`);
}
for (const [name, slug] of [...code.FOOTER_REGIONS, ...code.FOOTER_CITIES]) {
  if (!seen.path.has(code.placePath(slug))) throw new Error(`The footer links to ${name}, but that page does not exist`);
}

// ---------------------------------------------------------------- Files that are the same for everyone

mkdirSync(DIST, { recursive: true });
const write = (file, content) => writeFileSync(join(DIST, file), content);
write('404.html', code.drawMissing(template, site));
write('app.html', code.drawEmpty(template)); // the basket and the panels start from this
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['pages', 'phones', 'locations', 'articles'].map((name) => `  <sitemap><loc>${SITE_URL}/sitemap-${name}.xml</loc></sitemap>`).join('\n')}
</sitemapindex>
`,
);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

console.log(`Pages checked: ${seen.path.size} (${Object.entries(counts).map(([name, count]) => `${count} ${name}`).join(', ')}), plus ${site.posts.length} articles`);
if (problems.length > 0) {
  console.warn(`Worth a look:\n  ${problems.slice(0, 30).join('\n  ')}${problems.length > 30 ? `\n  and ${problems.length - 30} more` : ''}`);
}
