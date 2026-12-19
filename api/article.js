// Serves /blog/<address> with the whole article already in the page, so Google can read a new post the moment it is
// published. The browser then takes over with the normal React page (src/pages/BlogDetail.tsx).
import { askApi, escapeHtml, scriptJson, SITE_NAME, SITE_URL } from './_lib.js';

const page = async (path) => (await fetch(`${SITE_URL}${path}`, { signal: AbortSignal.timeout(5000) })).text();

const longDate = (value) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });

function headTags(article, url) {
  const title = escapeHtml(article.metaTitle || article.title);
  const description = escapeHtml(article.metaDescription || article.excerpt);
  const image = escapeHtml(article.image || `${SITE_URL}/og-image.png`);
  const organization = {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/logo.png`,
    email: 'support@recyclemydevice.co.uk',
    address: { '@type': 'PostalAddress', streetAddress: '90 Watery Lane', addressLocality: 'Preston', addressRegion: 'Lancashire', postalCode: 'PR2 1AU', addressCountry: 'GB' },
  };
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      {
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.metaDescription || article.excerpt,
        ...(article.image && { image: article.image }),
        datePublished: article.publishedAt,
        dateModified: article.updatedAt || article.publishedAt,
        author: article.author ? { '@type': 'Person', name: article.author } : { '@id': organization['@id'] },
        publisher: { '@id': organization['@id'] },
        mainEntityOfPage: url,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          ['Home', `${SITE_URL}/`],
          ['Blog', `${SITE_URL}/blog`],
          [article.title, url],
        ].map(([name, item], index) => ({ '@type': 'ListItem', position: index + 1, name, item })),
      },
    ],
  };
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    `<link rel="canonical" href="${url}" />`,
    '<meta property="og:type" content="article" />',
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    '<meta property="og:locale" content="en_GB" />',
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${image}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<script type="application/ld+json" id="page-schema">${scriptJson(schema)}</script>`,
  ].join('\n    ');
}

// The same layout and class names as the React page, so nothing moves when it takes over
const mainHtml = (article) => `<main>
  <section class="site-container pt-6"><div class="rounded-4xl bg-brand-100 px-6 py-12 sm:px-12 sm:py-16">
    <nav aria-label="Breadcrumb" class="text-sm text-ink-600"><ol class="flex min-w-0 flex-wrap items-center gap-1">
      <li><a href="/" class="inline-flex min-h-10 items-center">Home</a></li>
      <li><a href="/blog" class="inline-flex min-h-10 items-center">Blog</a></li>
    </ol></nav>
    <div class="mt-4 max-w-4xl">
      <span class="tag bg-white">${escapeHtml(article.category)}</span>
      <h1 class="mt-4 break-words text-3xl font-bold leading-tight tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">${escapeHtml(article.title)}</h1>
      <div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-ink-500">${article.author ? `<span>${escapeHtml(article.author)}</span>` : ''}<time datetime="${escapeHtml(article.publishedAt)}">${longDate(article.publishedAt)}</time></div>
    </div>
  </div></section>
  ${
    article.image
      ? `<div class="site-container pt-6"><div class="overflow-hidden rounded-4xl bg-ink-100"><img src="${escapeHtml(article.image)}" alt="${escapeHtml(article.imageAlt || article.title)}" class="h-56 w-full object-cover sm:h-80 md:h-96 lg:h-[28rem]" /></div></div>`
      : ''
  }
  <section class="site-container py-12 sm:py-16"><article class="mx-auto max-w-3xl"><div class="prose-site break-words text-[15px] sm:text-base">${article.content}</div></article></section>
</main>`;

export default async function handler(request, response) {
  const slug = String(request.query.slug || '');
  response.setHeader('Content-Type', 'text/html; charset=utf-8');

  try {
    // The visitor's own browser counts the view
    const { status, data: article } = await askApi(`/customer/blogs/${encodeURIComponent(slug)}?count=no`);

    if (status === 404) {
      response.setHeader('Cache-Control', 'public, s-maxage=60');
      return response.status(404).send(await page('/404'));
    }
    if (!article) throw new Error(`The API answered ${status}`);

    // An old address or an id still works, but the article has only one real address
    if (article.slug && article.slug !== slug) {
      response.setHeader('Cache-Control', 'public, s-maxage=300');
      return response.redirect(308, `/blog/${encodeURIComponent(article.slug)}`);
    }

    const path = `/blog/${slug}`;
    const html = (await page('/article'))
      .replace('<!--article-head-->', () => headTags(article, `${SITE_URL}${path}`))
      .replace('<!--article-main-->', () => mainHtml(article))
      .replace('<!--article-data-->', () => `<script type="application/json" id="page-data">${scriptJson({ path, article })}</script>`);

    // Kept for 5 minutes, then refreshed in the background while visitors still get the copy
    response.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
    return response.status(200).send(html);
  } catch (error) {
    // The API sleeps when it is quiet. Send the empty page, which waits for it in the browser.
    console.error('Article:', error.message);
    response.setHeader('Cache-Control', 'no-store');
    return response.status(200).send(await page('/app'));
  }
}
