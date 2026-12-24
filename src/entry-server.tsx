import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { CartProvider } from './contexts/CartContext';
import { PUBLIC_PAGES, publicPageAt } from './pages/publicPages';
import { HeadContext, headTags, schemaGraph, SeoProps } from './seo/Seo';
import { PageData, PageDataProvider } from './seo/pageData';
import { absoluteUrl } from './seo/site';
import { pageStyles, StyleRule } from './server/pageStyles';
import { Page, Site, SitemapName, sitemapPages } from './server/site';

// Turns a public page into a finished HTML file. Used by api/page.js for every visit the CDN has no copy for, and by
// scripts/seo/build.mjs, which draws them all once to check them.
export { blogPath } from './data/blog';
export { FOOTER_CITIES, FOOTER_REGIONS } from './data/footerPlaces';
export { placePath, PLACES_PATH } from './seo/places';
export { SITE_URL } from './seo/site';
export { allPaths, articlePage, findPage, readSite } from './server/site';

/** Browsers load each page's code when it is opened. Here they are all needed first, so wait for this before drawing. */
export const ready = Promise.all(PUBLIC_PAGES.map((page) => page.ready()));

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** JSON that is safe inside a <script> tag. */
const scriptJson = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

function render(path: string, data: PageData | null) {
  const head: { current: SeoProps | null } = { current: null };
  const html = renderToString(
    <StrictMode>
      <HeadContext.Provider value={head}>
        <PageDataProvider value={data}>
          <StaticRouter location={path}>
            <CartProvider startEmpty>
              <App />
            </CartProvider>
          </StaticRouter>
        </PageDataProvider>
      </HeadContext.Provider>
    </StrictMode>,
  );
  if (!head.current) throw new Error(`${path} has no title or description`);

  const seo = head.current;
  const schema = schemaGraph(seo);
  const tags = [
    `<title>${escapeHtml(seo.title)}</title>`,
    ...headTags(seo).map(
      ({ tag, attributes }) =>
        `<${tag} ${Object.entries(attributes)
          .map(([name, value]) => `${name}="${escapeHtml(value)}"`)
          .join(' ')} />`,
    ),
    ...(schema ? [`<script type="application/ld+json" id="page-schema">${scriptJson(schema)}</script>`] : []),
  ];
  return { html, head: tags.join('\n    '), seo };
}

/** The site's index.html, and its stylesheet in pieces. */
export interface Template {
  html: string;
  styles: StyleRule[];
  /** The script files each page's code is in, by the page's file name. */
  scripts: Record<string, string[]>;
}

/** The rules this page uses go inside it. The stylesheet itself then loads without holding the page up. */
const withStyles = ({ html, styles }: Template, root: string) =>
  html.replace(/<link rel="stylesheet"[^>]*>/, (link) =>
    [
      `<style>${pageStyles(root, styles)}</style>`,
      link.replace('>', ` media="print" onload="this.media='all'">`),
      `<noscript>${link}</noscript>`,
    ].join('\n    '),
  );

/** Tells the browser about the page's own code now, instead of when the main script asks for it. */
const scriptLinks = ({ scripts }: Template, path: string) =>
  (scripts[publicPageAt(path)?.file || ''] || []).map((file) => `<link rel="modulepreload" crossorigin href="/${file}" />`).join('\n    ');

/** Puts a page into the site's index.html. */
const fill = (template: string, head: string, root: string, data?: PageData) =>
  template
    .replace(/<!--head-->[\s\S]*<!--\/head-->/, () => head)
    .replace(
      '<div id="root"></div>',
      () => root + (data ? `\n    <script type="application/json" id="page-data">${scriptJson(data)}</script>` : ''),
    );

/** Draws a page. The data saved with it only has the price lists it really shows. */
export function draw(page: Page, site: Site, template?: Template) {
  const used = new Set<string>();
  const prices = new Proxy(site.prices, {
    get: (all, id: string) => {
      used.add(id);
      return all[id];
    },
  });
  const showsPrices = Boolean(page.data.devices);
  const facts: PageData = { ...page.data, site: site.info };
  const { html, head, seo } = render(page.path, showsPrices ? { ...facts, prices } : facts);
  const data: PageData = showsPrices
    ? { ...facts, prices: Object.fromEntries([...used].filter((id) => site.prices[id]).map((id) => [id, site.prices[id]])) }
    : facts;
  const finished = template ? fill(withStyles(template, html), [head, scriptLinks(template, page.path)].filter(Boolean).join('\n    '), `<div id="root" data-path="${page.path}">${html}</div>`, data) : '';
  return { html: finished, data, seo, body: html };
}

/** The page for an address that doesn't exist. */
export function drawMissing(template: Template, site?: Site) {
  const { html, head } = render('/404', site ? { path: '/404', site: site.info } : null);
  return fill(withStyles(template, html), head, `<div id="root">${html}</div>`);
}

/** An empty page that the browser fills in. Used by the basket and the panels. */
export const drawEmpty = ({ html }: Template) => fill(html, '<title>Recycle My Device</title>', '<div id="root"></div>');

export function sitemapXml(name: SitemapName, site: Site) {
  const rows = sitemapPages(name, site).map(({ path, lastmod, image }) => {
    const picture = image?.startsWith('/') ? absoluteUrl(image) : image;
    return `  <url><loc>${escapeHtml(absoluteUrl(path))}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${
      picture ? `<image:image><image:loc>${escapeHtml(picture)}</image:loc></image:image>` : ''
    }</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rows.join('\n')}
</urlset>
`;
}
