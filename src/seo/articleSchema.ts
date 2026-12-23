import type { Faq } from '../components/FaqList';
import { BlogArticle, blogPath } from '../data/blog';
import { absoluteUrl, SITE_NAME, SITE_URL } from './site';

const TEAM = 'Recycle My Device Team';

const plain = (html: string) =>
  html
    .replace(/<\/(p|li|td|th|tr|h\d)>|<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/** Questions written in the article itself: smaller headings under one like "Frequently asked questions". */
function faqsInText(html: string): Faq[] {
  const [, section = ''] = html.split(/<h2[^>]*>[^<]*\b(?:questions|FAQs?)\b[^<]*<\/h2>/i);
  const parts = section.split(/<h2[ >]/i)[0].split(/<h3[^>]*>/i).slice(1);
  return parts
    .map((part, index) => {
      const [question, answer = ''] = part.split(/<\/h3>/i);
      // The last answer can be followed by the article's closing words, so only its first paragraph counts
      return { question: plain(question), answer: plain(index === parts.length - 1 ? answer.split(/<\/p>/i)[0] : answer) };
    })
    .filter(({ question, answer }) => question.endsWith('?') && answer);
}

export const articleFaqs = (article: BlogArticle): Faq[] => {
  const added = article.faqs || [];
  return [...faqsInText(article.content).filter(({ question }) => !added.some((faq) => faq.question === question)), ...added];
};

/** What Google needs to know about a blog article. Every article gets it, new ones included. */
export function articleSchema(article: BlogArticle) {
  const author = article.author || TEAM;
  const isUs = author === TEAM || author === SITE_NAME;
  return {
    '@type': 'Article',
    headline: article.title.slice(0, 110), // the longest Google accepts
    description: article.metaDescription || article.excerpt,
    ...(article.image && { image: [article.image] }),
    author: { '@type': isUs ? 'Organization' : 'Person', name: author, ...(isUs && { url: `${SITE_URL}/` }) },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` },
    },
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    mainEntityOfPage: { '@type': 'WebPage', '@id': absoluteUrl(blogPath(article)) },
  };
}
