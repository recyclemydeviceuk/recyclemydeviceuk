import { SITE_URL } from '../seo/site';
import sizes from './pictureSizes.json';

/**
 * Our own pictures come in several widths, made by scripts/pictures.mjs. The browser picks the smallest one that is
 * sharp enough for the space the picture fills.
 */
const WIDTHS: Record<string, number[]> = { devices: [160, 320, 480], images: [320, 480, 640, 960, 1280] };
const PHONE_SIZE = [800, 800];

/**
 * What an <img> needs to load quickly and hold its space: spread it into the tag. `space` is how wide the picture is
 * drawn, for example "(min-width: 1024px) 250px, 40vw". A picture from anywhere else is used as it is.
 */
export function picture(address: string, space: string) {
  const src = address.startsWith(`${SITE_URL}/`) ? address.slice(SITE_URL.length) : address;
  const [, folder, file] = src.match(/^\/(devices|images)\/(.+\.webp)$/) || [];
  const size = folder === 'devices' ? PHONE_SIZE : (sizes as Record<string, number[]>)[src];
  if (!size) return { src };
  const [width, height] = size;
  const copies = WIDTHS[folder].filter((each) => each < width).map((each) => `/${folder}/w${each}/${file} ${each}w`);
  return { src, width, height, ...(copies.length > 0 && { srcSet: [...copies, `${src} ${width}w`].join(', '), sizes: space }) };
}
