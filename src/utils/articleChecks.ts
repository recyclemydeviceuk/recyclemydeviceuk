export interface ArticleDraft {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  imageAlt: string;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
}

export interface Check {
  ok: boolean;
  text: string;
}

const simple = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Turns a title into an address: "Sell your iPhone 17" becomes "sell-your-iphone-17". */
export const toSlug = (text: string) => simple(text.replace(/&/g, ' and ').replace(/['’]/g, '')).replace(/ /g, '-');

export const wordCount = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;

/** What Google looks for in an article. Each line says what is right or what to change. */
export function checkArticle(article: ArticleDraft): Check[] {
  const page = new DOMParser().parseFromString(article.content, 'text/html');
  const keyword = simple(article.focusKeyword);
  const has = (text: string) => keyword !== '' && ` ${simple(text)} `.includes(` ${keyword} `);

  const title = (article.metaTitle || article.title).trim();
  const description = (article.metaDescription || article.excerpt).trim();
  const headings = [...page.querySelectorAll('h2, h3')].map((heading) => heading.textContent || '');
  const firstParagraph = page.querySelector('p')?.textContent || '';
  const ownLinks = [...page.querySelectorAll('a')].filter((link) =>
    /^(\/(?!\/)|https?:\/\/(www\.)?recyclemydevice\.co\.uk)/i.test(link.getAttribute('href') || ''),
  ).length;
  const words = wordCount(article.content);

  const keywordChecks: Check[] = keyword
    ? [
        { ok: has(title), text: has(title) ? 'The keyword is in the Google title' : 'Put the keyword in the title' },
        { ok: has(description), text: has(description) ? 'The keyword is in the description' : 'Put the keyword in the description' },
        { ok: has(article.slug || toSlug(article.title)), text: has(article.slug || toSlug(article.title)) ? 'The keyword is in the web address' : 'Put the keyword in the web address' },
        { ok: has(firstParagraph), text: has(firstParagraph) ? 'The first paragraph uses the keyword' : 'Use the keyword in the first paragraph' },
        { ok: headings.some(has), text: headings.some(has) ? 'A heading uses the keyword' : 'Use the keyword in at least one heading' },
      ]
    : [{ ok: false, text: 'Add the main keyword people will search for' }];

  return [
    ...keywordChecks,
    {
      ok: title.length >= 30 && title.length <= 60,
      text: title.length > 60 ? `The Google title is ${title.length} characters, so Google will cut it. Aim for 30 to 60` : title.length < 30 ? `The Google title is ${title.length} characters. Aim for 30 to 60` : 'The Google title is a good length',
    },
    {
      ok: description.length >= 110 && description.length <= 160,
      text: description.length >= 110 && description.length <= 160 ? 'The description is a good length' : `The description is ${description.length} characters. Aim for 110 to 160`,
    },
    { ok: words >= 600, text: words >= 600 ? `${words} words is plenty for Google` : `${words} words so far. Aim for 600 or more` },
    { ok: headings.length >= 2, text: headings.length >= 2 ? 'Headings break up the text' : 'Add at least two headings' },
    { ok: ownLinks > 0, text: ownLinks > 0 ? 'It links to another page on this website' : 'Link to a page on this website, such as /sell-your-phone' },
    {
      ok: Boolean(article.image && article.imageAlt.trim()),
      text: !article.image ? 'Add a main picture' : article.imageAlt.trim() ? 'The main picture is described' : 'Describe the main picture',
    },
  ];
}
