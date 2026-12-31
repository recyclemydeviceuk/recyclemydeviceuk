// Serves every public page with today's phones, prices and the panel's changes already in it, so visitors and Google
// always get the finished page. The browser then takes over with the same React code.
//
// With ?format=json it sends just the page's data, for when someone moves between pages inside the site.
import { askApi } from './_api.js';
import { emptyPage, getSite, keepOnCdn, pageTag, pageTemplate, recall, remember, savedArticles, siteCode } from './_lib.js';

/** The article, null when there isn't one, or an error when we can't know because the API is asleep. */
async function findArticle(slug, site, code) {
  const key = `article:${slug}`;
  const copies = [await recall(key), (await savedArticles())[slug]].filter(Boolean);
  // A copy is as good as the article itself until someone edits it
  const listed = site.posts.find((post) => code.blogPath(post) === `/blog/${slug}`);
  const same = listed?.updatedAt && copies.find(({ updatedAt }) => updatedAt === listed.updatedAt);
  if (same) return same;
  try {
    // The visitor's own browser counts the view
    const { status, data } = await askApi(`/customer/blogs/${encodeURIComponent(slug)}?count=no`);
    if (status === 404) return null;
    if (!data) throw new Error(`The API answered ${status}`);
    await remember(key, data);
    return data;
  } catch (error) {
    if (copies.length > 0) return copies[0];
    throw error;
  }
}

async function find(path, site, code) {
  const [, section, slug] = path.split('/');
  if (section !== 'blog' || !slug) return code.findPage(path, site);
  if (!/^[\w-]+$/.test(slug)) return null;
  const article = await findArticle(slug, site, code);
  if (!article) return null;
  const page = code.articlePage(article, site);
  // An old address or an id still works, but an article has only one real address
  return page.path === path ? page : { moved: page.path };
}

export default async function handler(request, response) {
  const wanted = String([].concat(request.query.path || '/')[0]).replace(/\/+$/, '') || '/';
  const path = wanted === '/home' ? '/' : wanted;
  const asData = request.query.format === 'json';

  try {
    const [code, template, now] = await Promise.all([siteCode(), pageTemplate(), getSite()]);
    let { site, upToDate } = now;
    const look = () => (/^\/[^/]*(\/[^/]+)?$/.test(path) ? find(path, site, code) : null);
    let page = await look();
    if (!page && !upToDate) {
      // It could have been made a moment ago, so this time wait for the API
      ({ site, upToDate } = await getSite({ patient: true }));
      page = await look();
      if (!page && !upToDate) throw new Error('not in what the API said last');
    }
    keepOnCdn(response, [pageTag(path)], page ? 300 : 60);

    if (!page) {
      if (asData) return response.status(404).json({ path, missing: true });
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      return response.status(404).send(code.drawMissing(template, site));
    }
    if (page.moved) return asData ? response.status(200).json({ path, moved: page.moved }) : response.redirect(308, page.moved);

    const { data, html } = code.draw(page, site, template);
    if (asData) return response.status(200).json(data);
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    return response.status(200).send(html);
  } catch (error) {
    // Nothing to show yet. The browser draws the page itself, and the status tells Google to come back later.
    console.error(`${path}:`, error);
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Retry-After', '120');
    if (asData) return response.status(503).json({ path });
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    return response.status(503).send(await emptyPage());
  }
}
