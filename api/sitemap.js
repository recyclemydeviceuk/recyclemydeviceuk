// /sitemap-pages.xml, /sitemap-phones.xml, /sitemap-locations.xml and /sitemap-articles.xml. New phones, landing pages
// and articles are in them as soon as they are published, and pages set to "noindex" are not.
import { getSite, keepOnCdn, siteCode } from './_lib.js';

const NAMES = ['pages', 'phones', 'locations', 'articles'];

export default async function handler(request, response) {
  const name = String(request.query.name || '');
  if (!NAMES.includes(name)) return response.status(404).send('Not found');
  try {
    const [code, { site }] = await Promise.all([siteCode(), getSite()]);
    keepOnCdn(response, ['sitemap'], 600);
    response.setHeader('Content-Type', 'application/xml; charset=utf-8');
    return response.status(200).send(code.sitemapXml(name, site));
  } catch (error) {
    console.error('Sitemap:', error);
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Retry-After', '120');
    return response.status(503).send('Please try again in a moment');
  }
}
