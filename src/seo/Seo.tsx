import { createContext, useContext, useEffect } from 'react';
import { faqSchema, SeoFields, SitePage } from './managed';
import { useCurrentPage } from './pageData';
import { absoluteUrl, ORGANIZATION, SITE_NAME, SITE_URL } from './site';

export interface Crumb {
  name: string;
  path: string;
}

export interface SeoProps {
  title: string;
  description: string;
  /** Address without the domain, query or trailing slash, for example /sell/iphone-15 */
  path: string;
  /** Keeps the page out of search results. */
  noindex?: boolean;
  type?: 'website' | 'article';
  /** Trail shown on the page, starting at Home. Also sent to Google as breadcrumbs. */
  crumbs?: Crumb[];
  /** Extra schema.org items for this page. */
  schema?: object[];
  /** The address that should get the credit, when it isn't this one. */
  canonical?: string;
  /** Picture shown when the page is shared. */
  image?: string;
}

/** Filled in while the build renders a page, so its tags end up in the HTML file. */
export const HeadContext = createContext<{ current: SeoProps | null } | null>(null);

export interface HeadTag {
  tag: 'meta' | 'link';
  key: string;
  attributes: Record<string, string>;
}

const fullUrl = (address: string) => (address.startsWith('/') ? absoluteUrl(address) : address);

export function headTags({ title, description, path, noindex, canonical, image: picture, type = 'website' }: SeoProps): HeadTag[] {
  const url = fullUrl(canonical || path);
  const image = picture ? fullUrl(picture) : `${SITE_URL}/og-image.png`;
  const meta = (attribute: 'name' | 'property', name: string, content: string): HeadTag => ({
    tag: 'meta',
    key: `meta[${attribute}="${name}"]`,
    attributes: { [attribute]: name, content },
  });

  return [
    meta('name', 'description', description),
    meta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'),
    ...(noindex ? [] : [{ tag: 'link' as const, key: 'link[rel="canonical"]', attributes: { rel: 'canonical', href: url } }]),
    meta('property', 'og:type', type),
    meta('property', 'og:site_name', SITE_NAME),
    meta('property', 'og:locale', 'en_GB'),
    meta('property', 'og:url', url),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:image', image),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', image),
  ];
}

export function schemaGraph({ crumbs, schema = [], noindex }: SeoProps) {
  if (noindex) return null;
  const items: object[] = [ORGANIZATION, ...schema];
  if (crumbs && crumbs.length > 1) {
    items.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: absoluteUrl(crumb.path),
      })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': items };
}

/** The page's own details, with anything the team wrote in the panel used instead. */
export function withPanelChanges(props: SeoProps, own?: SeoFields, page?: SitePage | null): SeoProps {
  const { title, description, canonical, noindex } = own || page?.seo || {};
  const { faqs = [], image } = page || {};
  // Google wants one list of questions per page, so ours join any the page already has
  const isFaqs = (item: object) => (item as { '@type'?: string })['@type'] === 'FAQPage';
  const schema = props.schema || [];
  const questions = schema.find(isFaqs) as ReturnType<typeof faqSchema> | undefined;
  const added = faqSchema(faqs);
  return {
    ...props,
    title: title || props.title,
    description: description || props.description,
    canonical: canonical || props.canonical,
    noindex: noindex || props.noindex,
    image: image || props.image,
    schema:
      faqs.length === 0
        ? schema
        : questions
          ? schema.map((item) => (item === questions ? { ...questions, mainEntity: [...questions.mainEntity, ...added.mainEntity] } : item))
          : [...schema, added],
  };
}

/** Sets the page title, description, canonical address and structured data. Use once per page. */
export default function Seo({ own, ...page }: SeoProps & { own?: SeoFields }) {
  const { data } = useCurrentPage();
  const props = withPanelChanges(page, own, data?.path === page.path ? data.managed : null);
  const head = useContext(HeadContext);
  if (head) head.current = props;

  const graph = JSON.stringify(schemaGraph(props));
  const tags = JSON.stringify(headTags(props));

  useEffect(() => {
    document.title = props.title;

    const wanted = JSON.parse(tags) as HeadTag[];
    wanted.forEach(({ tag, key, attributes }) => {
      let element = document.head.querySelector(key);
      if (!element) {
        element = document.createElement(tag);
        document.head.appendChild(element);
      }
      Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
    });
    if (!wanted.some(({ key }) => key === 'link[rel="canonical"]')) {
      document.head.querySelector('link[rel="canonical"]')?.remove();
    }

    let script = document.getElementById('page-schema');
    if (graph === 'null') {
      script?.remove();
      return;
    }
    if (!script) {
      script = document.createElement('script');
      script.id = 'page-schema';
      script.setAttribute('type', 'application/ld+json');
      document.head.appendChild(script);
    }
    script.textContent = graph;
  }, [props.title, tags, graph]);

  return null;
}
