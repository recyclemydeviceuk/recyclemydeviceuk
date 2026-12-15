/** The one address search engines should use. The non-www address redirects here. */
export const SITE_URL = 'https://www.recyclemydevice.co.uk';
export const SITE_NAME = 'Recycle My Device';

export const absoluteUrl = (path: string) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`);

export const ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/logo.png`,
};
