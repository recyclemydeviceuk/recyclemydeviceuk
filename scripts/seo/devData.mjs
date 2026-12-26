/** Answers /data/<page>.json while running `npm run dev`, which api/page.js does on the real site. */
import { readFileSync } from 'node:fs';
import { askApi, fetchSite } from '../../api/_api.js';
import { placePages } from './places.mjs';

export const devData = () => ({
  name: 'dev-page-data',
  apply: 'serve',
  // The router's plain-JavaScript build hides StaticRouter from Vite, so let Vite read the modern one
  config: () => ({ ssr: { noExternal: ['react-router-dom', 'react-router'], resolve: { conditions: ['module-sync'] } } }),
  configureServer(server) {
    server.middlewares.use('/data', async (request, response) => {
      response.setHeader('Content-Type', 'application/json');
      try {
        const name = decodeURIComponent(request.url.split('?')[0]).replace(/\.json$/, '');
        const path = name === '/home' ? '/' : name;
        const [code, api] = await Promise.all([server.ssrLoadModule('/src/entry-server.tsx'), fetchSite(75_000)]);
        await code.ready;
        const raw = JSON.parse(readFileSync(new URL('../../seo-data/places.json', import.meta.url), 'utf8'));
        const pages = placePages(raw, api.pricing.flatMap(({ pricing }) => pricing.map(({ recycler }) => recycler)).filter((item, at, all) => all.findIndex(({ id }) => id === item.id) === at));
        const site = code.readSite(api, {
          updated: raw.updated,
          pages: pages.map((place) => ({ path: place.kind === 'hub' ? code.PLACES_PATH : code.placePath(place.slug), place })),
        });
        const article = path.startsWith('/blog/') && (await askApi(`/customer/blogs/${path.slice(6)}?count=no`)).data;
        const page = article ? code.articlePage(article, site) : code.findPage(path, site);
        if (!page) {
          response.statusCode = 404;
          return response.end('{}');
        }
        return response.end(JSON.stringify(page.moved ? { path, moved: page.moved } : code.draw(page, site).data));
      } catch (error) {
        console.error(error);
        response.statusCode = 503;
        return response.end('{}');
      }
    });
  },
});
