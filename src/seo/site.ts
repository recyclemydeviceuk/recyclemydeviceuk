/** The one address search engines should use. The non-www address redirects here. */
export const SITE_URL = 'https://www.recyclemydevice.co.uk';
export const SITE_NAME = 'Recycle My Device';

export const absoluteUrl = (path: string) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`);

/** Our one email address, for everything. */
export const SUPPORT_EMAIL = 'support@recyclemydevice.co.uk';

/** Our postal address. */
export const ADDRESS = { street: '90 Watery Lane', town: 'Preston', county: 'Lancashire', postcode: 'PR2 1AU' };
export const ADDRESS_LINES = [ADDRESS.street, ADDRESS.town, ADDRESS.county, ADDRESS.postcode];
export const ADDRESS_TEXT = ADDRESS_LINES.join(', ');

export const ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png`, width: 919, height: 364 },
  email: SUPPORT_EMAIL,
  address: {
    '@type': 'PostalAddress',
    streetAddress: ADDRESS.street,
    addressLocality: ADDRESS.town,
    addressRegion: ADDRESS.county,
    postalCode: ADDRESS.postcode,
    addressCountry: 'GB',
  },
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: SUPPORT_EMAIL, areaServed: 'GB', availableLanguage: 'en' },
};
