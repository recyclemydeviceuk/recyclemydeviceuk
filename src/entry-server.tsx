import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { CartProvider } from './contexts/CartContext';
import { HeadContext, headTags, schemaGraph, SeoProps } from './seo/Seo';
import { PageData, PageDataProvider } from './seo/pageData';

// Used by scripts/seo/build.mjs, which turns every public page into an HTML file
export { blogPath } from './data/blog';
export { deviceImage } from './data/deviceImages';
export { groupFaqs } from './data/faqs';
export { FOOTER_CITIES, FOOTER_REGIONS } from './data/footerPlaces';
export { guidePath, GUIDES, GUIDES_UPDATED } from './seo/guides';
export { phoneGroups, phonePath } from './seo/phones';
export { placePath, PLACES_PATH } from './seo/places';
export { toPriceList } from './seo/prices';
export { absoluteUrl, SITE_URL } from './seo/site';

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** JSON that is safe inside a <script> tag. */
export const scriptJson = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

export function render(path: string, data: PageData | null) {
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
