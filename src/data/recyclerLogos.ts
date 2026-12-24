/**
 * Partner logos we keep a small copy of, so a page never waits for the partner's own website. A logo that is not here
 * (a new partner, or one that changes its logo) is shown from its own address.
 */
const COPIES: Record<string, string> = {
  'https://cashmydevice.co.uk/wp-content/uploads/2026/04/cropped-Black-and-Orange-Mobile-Services-Shop-Logo-4-192x192.png':
    '/images/recyclers/cash-my-device.webp',
  'https://sellyourfone.co.uk/wp-content/uploads/2024/08/Sell-Your-Phone-Favicon-600x600.png': '/images/recyclers/sell-your-fone.webp',
};

export const recyclerLogo = (address = '') => COPIES[address] || address;
