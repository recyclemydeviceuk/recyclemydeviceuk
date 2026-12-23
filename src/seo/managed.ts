import type { ConditionMeanings } from '../data/offer';
import type { Faq } from '../components/FaqList';

/** What the panel lets the team change on a page. Everything is optional: pages write their own when it's empty. */

export interface SeoFields {
  title?: string;
  description?: string;
  /** Another address that should get the credit: "/sell/iphone" or a full one. */
  canonical?: string;
  noindex?: boolean;
}

export interface LinkItem {
  label: string;
  url: string;
}

export interface Picture {
  url: string;
  alt?: string;
}

/** The parts of a phone's page that are written in the panel. */
export interface PhoneDetails {
  heading?: string;
  description?: string;
  content?: string;
  imageAlt?: string;
  gallery?: Picture[];
  specs?: { label: string; value: string }[];
  faqs?: Faq[];
  /** Ids of phones to link to first. */
  related?: string[];
  links?: LinkItem[];
  seo?: SeoFields;
}

export type PageBlock = 'phones' | 'prices' | 'recyclers' | 'steps' | 'articles';

/** A landing page made in the panel, or the team's changes to a page the website already has. */
export interface SitePage {
  kind: 'landing' | 'existing';
  path: string;
  oldPaths?: string[];
  name: string;
  template?: string;
  heading?: string;
  intro?: string;
  content?: string;
  image?: string;
  imageAlt?: string;
  blocks?: PageBlock[];
  /** The maker whose phones the page shows, for example "Apple". */
  brand?: string;
  /** Ids of the phones it shows, when they were chosen one by one. */
  phones?: string[];
  faqs?: Faq[];
  links?: LinkItem[];
  seo?: SeoFields;
  publishedAt?: string;
  updatedAt?: string;
}

/** Links and headings that every page needs to know about. */
export interface SiteInfo {
  menu: { title: string; links: { to: string; label: string }[] }[];
  /** Published landing pages, for the footer. */
  pages: { to: string; label: string }[];
  /** Headings the team changed, by address, so they are right the moment someone moves to that page. */
  headings: Record<string, string>;
  /** What New, Working and Broken mean, from the panel. */
  conditions?: ConditionMeanings;
}

export const faqSchema = (faqs: Faq[]) => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
});
