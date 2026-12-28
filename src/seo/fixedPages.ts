/**
 * Pages the website always has. Their search details, headings and extra text can be changed in the panel.
 * `updated` is the day our own words on the page last changed, for the sitemap. Pages without it show phones or articles,
 * so their date comes from those.
 */
export const FIXED_PAGES: { path: string; name: string; updated?: string }[] = [
  { path: '/', name: 'Home' },
  { path: '/sell-your-phone', name: 'Sell Your Phone' },
  { path: '/how-it-works', name: 'How It Works', updated: '2026-12-23' },
  { path: '/faqs', name: 'FAQs', updated: '2026-12-23' },
  { path: '/blog', name: 'Blog' },
  { path: '/guides', name: 'Guides' },
  { path: '/track-order', name: 'Track Your Order', updated: '2026-12-23' },
  { path: '/contact', name: 'Contact', updated: '2026-12-23' },
  { path: '/become-a-seller', name: 'Become a Seller', updated: '2026-12-23' },
  { path: '/privacy-policy', name: 'Privacy Policy', updated: '2026-12-23' },
  { path: '/terms-and-conditions', name: 'Terms and Conditions', updated: '2026-12-23' },
];
