// /sitemap-articles.xml: every published blog article, always up to date. The Blog page is in it too, because Google
// rejects an empty sitemap.
import { askApi, escapeHtml, SITE_URL } from './_lib.js';

export default async function handler(request, response) {
  try {
    const { status, data } = await askApi('/customer/blogs?limit=500');
    if (!data) throw new Error(`The API answered ${status}`);

    const rows = data.map(({ slug, updatedAt, publishedAt, image }) => {
      const lastmod = (updatedAt || publishedAt || '').slice(0, 10);
      return `  <url><loc>${SITE_URL}/blog/${encodeURIComponent(slug)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${
        image ? `<image:image><image:loc>${escapeHtml(image)}</image:loc></image:image>` : ''
      }</url>`;
    });
    response.setHeader('Content-Type', 'application/xml; charset=utf-8');
    response.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    response.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url><loc>${SITE_URL}/blog</loc></url>
${rows.join('\n')}
</urlset>
`);
  } catch (error) {
    console.error('Article sitemap:', error.message);
    response.setHeader('Retry-After', '120');
    response.status(503).send('Please try again in a moment');
  }
}
