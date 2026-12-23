import type { Faq } from '../../components/FaqList';
import { LinkItem, PageBlock, SeoFields } from '../../seo/managed';

/** Starting points for landing pages. Everything in them can be changed before the page is published. */
export interface PageTemplate {
  id: string;
  /** Name of the page, for its breadcrumb and the footer. */
  name: string;
  /** What the page is for, shown when choosing a template. */
  about: string;
  slug: string;
  /** Whose phones it shows. */
  brand?: string;
  heading: string;
  intro: string;
  blocks: PageBlock[];
  seo: SeoFields;
  content: string;
  faqs: Faq[];
  links: LinkItem[];
  /** Something to know before using it. */
  warning?: string;
}

const PAID: Faq = {
  question: 'How do I get paid?',
  answer: 'By bank transfer to your UK account, once the recycler has received your phone and checked it. Each offer says how soon that recycler pays.',
};
const REVISED: Faq = {
  question: 'What if the recycler offers less when my phone arrives?',
  answer: 'That can happen when a phone isn’t in the condition you described. You can say no and ask for it back. The offer shows whether there is a charge for the return.',
};
const CRACKED: Faq = {
  question: 'Can I sell a phone with a cracked screen?',
  answer: 'Yes, as long as it still turns on. Choose Broken as the condition and you’ll see what each recycler pays for it.',
};
const FREE: Faq = {
  question: 'Does it cost anything to compare prices?',
  answer: 'No. Comparing prices and selling through Recycle My Device is free. We earn a commission from the recycler, and it doesn’t change the price you’re paid.',
};

const COMPARE_LINKS: LinkItem[] = [
  { label: 'Sell an iPhone', url: '/sell/iphone' },
  { label: 'Sell a Samsung Galaxy', url: '/sell/samsung-galaxy' },
  { label: 'How it works', url: '/how-it-works' },
  { label: 'Check your phone’s condition', url: '/guides/check-phone-condition' },
];

const sameTopic = (path: string, what: string) =>
  `Your website already has ${path}, which lists every ${what}. Two pages about the same thing compete with each other in Google, so aim this one at a different search, or edit that page under Website pages instead.`;

export const TEMPLATES: PageTemplate[] = [
  {
    id: 'sell-iphone',
    name: 'Sell iPhone',
    about: 'Every iPhone with its best price, and a table of what each recycler pays.',
    slug: 'sell-iphone',
    brand: 'Apple',
    heading: 'Sell your iPhone and compare every offer',
    intro: 'See what UK recyclers pay for your iPhone today, choose the offer you like and post it free.',
    blocks: ['phones', 'prices', 'steps'],
    seo: {
      title: 'Sell iPhone UK | Compare Prices From Recyclers',
      description: 'Sell your iPhone for more. Compare what UK recyclers pay today for every model, storage size and condition, then post it free and get paid by bank transfer.',
    },
    content: `<h2>What decides the price of your iPhone</h2><p>Three things matter most: the model, how much storage it has and its condition. The same iPhone can be worth very different amounts to different recyclers on the same day, which is why it pays to look at every offer before you choose.</p><ul><li><strong>Model:</strong> Pro and Pro Max models hold their value longest.</li><li><strong>Storage:</strong> open Settings, General, About and look for Capacity.</li><li><strong>Condition:</strong> be honest about scratches and cracks, so the price you’re quoted is the price you’re paid.</li></ul><h2>Before you send it</h2><p>Back up your iPhone, sign out of your Apple Account and erase it. Until you sign out, Activation Lock stops the recycler from testing it. Our <a href="/guides/icloud-removal-guide">iCloud removal guide</a> shows each step.</p>`,
    faqs: [{ question: 'Which iPhones can I sell?', answer: 'All the models listed on this page. Choose yours to see today’s offers for its storage size and condition.' }, CRACKED, PAID, REVISED],
    links: [
      { label: 'iCloud removal guide', url: '/guides/icloud-removal-guide' },
      { label: 'Wipe your iPhone', url: '/guides/wipe-iphone-before-selling' },
      { label: 'Sell a Samsung Galaxy', url: '/sell/samsung-galaxy' },
    ],
    warning: sameTopic('/sell/iphone', 'iPhone'),
  },
  {
    id: 'sell-samsung',
    name: 'Sell Samsung',
    about: 'Every Samsung Galaxy with its best price, and what each recycler pays.',
    slug: 'sell-samsung',
    brand: 'Samsung',
    heading: 'Sell your Samsung phone and compare every offer',
    intro: 'Galaxy S, Z Fold, Z Flip or Note: see what UK recyclers pay for yours today and post it free.',
    blocks: ['phones', 'prices', 'steps'],
    seo: {
      title: 'Sell Samsung Phone UK | Compare Galaxy Prices',
      description: 'Sell your Samsung Galaxy for more. Compare what UK recyclers pay today for every model, storage size and condition. Free postage, paid by bank transfer.',
    },
    content: `<h2>Getting the most for your Galaxy</h2><p>Recyclers price Samsung phones by model, storage and condition. Check all three before you compare, because choosing the wrong storage size is the most common reason for a price changing later.</p><ul><li><strong>Model:</strong> open Settings, About phone.</li><li><strong>Storage:</strong> open Settings, Battery and device care, Storage.</li><li><strong>Condition:</strong> look at the screen with it switched off, in good light.</li></ul><h2>Before you send it</h2><p>Back it up, remove your Google and Samsung accounts, then reset it. If an account is left on the phone, the recycler can’t get past the first screen. Our <a href="/guides/wipe-samsung-galaxy-before-selling">guide to wiping a Galaxy</a> takes you through it.</p>`,
    faqs: [{ question: 'Which Samsung phones can I sell?', answer: 'All the Galaxy models listed on this page. Choose yours to see today’s offers for its storage size and condition.' }, CRACKED, PAID, REVISED],
    links: [
      { label: 'Wipe a Samsung Galaxy', url: '/guides/wipe-samsung-galaxy-before-selling' },
      { label: 'Unlock your phone', url: '/guides/unlock-your-phone' },
      { label: 'Sell an iPhone', url: '/sell/iphone' },
    ],
    warning: sameTopic('/sell/samsung-galaxy', 'Samsung Galaxy'),
  },
  {
    id: 'sell-google-pixel',
    name: 'Sell Google Pixel',
    about: 'For Google Pixel phones. Add the brand and its phones first.',
    slug: 'sell-google-pixel-phone',
    brand: 'Google',
    heading: 'Sell your Google Pixel and compare every offer',
    intro: 'Choose your Pixel to see what UK recyclers pay for it today, then post it free.',
    blocks: ['phones', 'prices', 'steps'],
    seo: {
      title: 'Sell Google Pixel UK | Compare Phone Prices',
      description: 'Sell your Google Pixel for more. Compare what UK recyclers pay today for each model, storage size and condition. Free postage, paid by bank transfer.',
    },
    content: `<h2>What your Pixel is worth</h2><p>The price depends on the model, its storage and its condition, and it differs from one recycler to the next. Choose your Pixel above to see the offers side by side.</p><h2>Before you send it</h2><p>Back up your phone, remove your Google account in Settings, then reset it. Leaving the account on locks the phone when it’s reset, and the recycler can’t test it.</p>`,
    faqs: [CRACKED, PAID, REVISED],
    links: [
      { label: 'Unlock your phone', url: '/guides/unlock-your-phone' },
      { label: 'Check its condition', url: '/guides/check-phone-condition' },
    ],
  },
  {
    id: 'compare-prices',
    name: 'Compare Phone Recycling Prices',
    about: 'A live price table: phones down the side, recyclers along the top.',
    slug: 'compare-phone-recycling-prices',
    heading: 'Compare phone recycling prices',
    intro: 'What UK recyclers pay today, side by side, so you can see who offers the most for your phone.',
    blocks: ['prices', 'phones', 'recyclers', 'steps'],
    seo: {
      title: 'Compare Phone Recycling Prices | Live UK Offers',
      description: 'Compare phone recycling prices from UK recyclers in one place. See who pays the most for your iPhone or Samsung today, with free postage on every offer.',
    },
    content: `<h2>Why prices differ so much</h2><p>Every recycler sells phones on in its own way. One might need a certain model this week, while another has plenty already. That’s why the best offer for an iPhone can come from one company and the best offer for a Galaxy from another.</p><h2>How to compare fairly</h2><ol><li>Choose your exact model and storage size.</li><li>Pick the condition honestly, using our <a href="/guides/check-phone-condition">condition guide</a>.</li><li>Look past the price as well: how soon you’re paid, how long the price is held and what a return costs.</li></ol>`,
    faqs: [
      { question: 'How often do the prices change?', answer: 'Recyclers can change their prices at any time. The ones on this page are today’s, and we check the price again when you press Sell now.' },
      FREE,
      PAID,
      REVISED,
    ],
    links: COMPARE_LINKS,
  },
  {
    id: 'sell-phone-comparison',
    name: 'Sell Phone Comparison',
    about: 'Explains comparison: phones first, then recyclers compared on reviews, payment and returns.',
    slug: 'sell-phone-comparison',
    heading: 'Sell your phone with a comparison, not a guess',
    intro: 'One search shows what each recycler pays, how fast it pays and what other sellers thought of it.',
    blocks: ['phones', 'recyclers', 'steps', 'articles'],
    seo: {
      title: 'Sell Phone Comparison | See Every UK Offer',
      description: 'Use our sell phone comparison to see each UK recycler’s price, payment speed and reviews for your model, then choose the offer that suits you best.',
    },
    content: `<h2>What you can compare</h2><ul><li><strong>Price:</strong> the highest offer is always marked.</li><li><strong>Payment:</strong> how soon each recycler pays after checking your phone.</li><li><strong>Returns:</strong> what it costs if you turn down a revised offer.</li><li><strong>Reviews:</strong> only people who sold a phone here can leave one.</li></ul><h2>The highest price isn’t the only thing</h2><p>If two offers are close, the one that pays sooner or returns phones for free may suit you better. Sort the offers on your phone’s page to put what matters to you first.</p>`,
    faqs: [
      FREE,
      { question: 'Who are the recyclers?', answer: 'UK companies that our team has checked and approved before their prices appear here.' },
      CRACKED,
      PAID,
    ],
    links: COMPARE_LINKS,
  },
  {
    id: 'best-place',
    name: 'Best Place to Sell a Phone UK',
    about: 'Helps people choose where to sell, with the recyclers compared on live prices and reviews.',
    slug: 'best-place-to-sell-phone-uk',
    heading: 'The best place to sell your phone in the UK',
    intro: 'It depends on your phone and what matters to you. Here’s how the recyclers compare today, and the other ways to sell.',
    blocks: ['recyclers', 'prices', 'phones', 'steps'],
    seo: {
      title: 'Best Place to Sell Phone UK | Recyclers Compared',
      description: 'Where is the best place to sell your phone in the UK? Compare recyclers on today’s prices, payment speed and reviews, and see how other options stack up.',
    },
    content: `<h2>Your options</h2><table><thead><tr><th>Where</th><th>Good for</th><th>Watch out for</th></tr></thead><tbody><tr><td>A phone recycler</td><td>A price before you post, and no messages from buyers</td><td>Prices vary, so compare a few</td></tr><tr><td>Selling it yourself</td><td>Often a higher price</td><td>Fees, time and the risk of a dispute</td></tr><tr><td>Trading it in</td><td>Money off a new phone in one go</td><td>You may get credit instead of cash</td></tr></tbody></table><h2>How to choose a recycler</h2><p>Start with the price for your exact model and condition. Then check how soon you’ll be paid, whether a return is free if you don’t accept a revised offer, and what other sellers say.</p>`,
    faqs: [
      { question: 'Who pays the most for phones?', answer: 'It changes with the model, storage, condition and day. Choose your phone to see today’s offers with the highest at the top.' },
      FREE,
      PAID,
      REVISED,
    ],
    links: COMPARE_LINKS,
  },
  {
    id: 'blank',
    name: '',
    about: 'An empty page. Write it from scratch and choose the sections you want.',
    slug: '',
    heading: '',
    intro: '',
    blocks: [],
    seo: {},
    content: '',
    faqs: [],
    links: [],
  },
];

/** The ready-made sections a landing page can show. */
export const BLOCKS: { id: PageBlock; label: string; about: string }[] = [
  { id: 'phones', label: 'Phones', about: 'Pictures with the best price, linking to each phone’s page' },
  { id: 'prices', label: 'Price table', about: 'What each recycler pays for each phone today' },
  { id: 'recyclers', label: 'Recyclers compared', about: 'Reviews, payment speed, returns and who pays the most' },
  { id: 'steps', label: 'How it works', about: 'The four steps from searching to getting paid' },
  { id: 'articles', label: 'Latest articles', about: 'Your three newest blog articles' },
];
