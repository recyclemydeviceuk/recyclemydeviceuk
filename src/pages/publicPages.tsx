import { ComponentType, lazy, useState } from 'react';
import { matchPath } from 'react-router-dom';

/**
 * The public pages. Each one's code is its own file, so a visitor only downloads the page they open. The first page is
 * loaded before the browser takes over from the server's HTML (src/main.tsx), and the server has them all.
 */
type Loader = () => Promise<{ default: ComponentType }>;

function publicPage(path: string, file: string, load: Loader) {
  let loaded: ComponentType | null = null;
  const ready = () =>
    load().then((module) => {
      loaded = module.default;
      return module;
    });
  const Later = lazy(ready);
  const Page = () => {
    // Settled once, so the page isn't started again when its code arrives
    const [Content] = useState<ComponentType>(() => loaded || Later);
    return <Content />;
  };
  return { path, file: `src/pages/${file}.tsx`, ready, Page };
}

export const PUBLIC_PAGES = [
  publicPage('/', 'Home', () => import('./Home')),
  publicPage('/sell-your-phone', 'SellYourPhone', () => import('./SellYourPhone')),
  publicPage('/sell/:slug', 'SellPage', () => import('./SellPage')),
  publicPage('/sell-my-phone', 'PlacePage', () => import('./PlacePage')),
  publicPage('/sell-my-phone/:slug', 'PlacePage', () => import('./PlacePage')),
  publicPage('/guides', 'Guides', () => import('./Guides').then(({ GuidesIndex }) => ({ default: GuidesIndex }))),
  publicPage('/guides/:slug', 'Guides', () => import('./Guides')),
  publicPage('/how-it-works', 'HowItWorks', () => import('./HowItWorks')),
  publicPage('/contact', 'ContactUs', () => import('./ContactUs')),
  publicPage('/faqs', 'FAQs', () => import('./FAQs')),
  publicPage('/track-order', 'TrackOrder', () => import('./TrackOrder')),
  publicPage('/blog', 'Blog', () => import('./Blog')),
  publicPage('/blog/:slug', 'BlogDetail', () => import('./BlogDetail')),
  publicPage('/become-a-seller', 'BecomeASeller', () => import('./BecomeASeller')),
  publicPage('/privacy-policy', 'PrivacyPolicy', () => import('./PrivacyPolicy')),
  publicPage('/terms-and-conditions', 'TermsAndConditions', () => import('./TermsAndConditions')),
  // Pages made in the panel
  publicPage('/:slug', 'LandingPage', () => import('./LandingPage')),
];

/** The page at an address. The list goes from exact addresses to patterns, so the first match is the right one. */
export const publicPageAt = (path: string) => PUBLIC_PAGES.find((page) => matchPath(page.path, path));
