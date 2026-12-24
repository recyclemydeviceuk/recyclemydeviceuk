import { picture } from './pictures';

/**
 * Catalogue photos come from two makers in very different shapes and sizes. Each one has a matching copy in
 * /public/devices: one back-and-front shot, same height, centred on the same square canvas.
 * A photo that is not listed here (for example one uploaded later in the admin panel) is shown as it is.
 */
const STANDARD_IMAGES: Record<string, string> = {
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-duo/iphone-duo-colors.png':
    '/devices/iphone-duo.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/sm-s741blgdeub/gallery/uk-galaxy-s26-fe-sm-s741-sm-s741blgdeub-554390225?$624_624_PNG$':
    '/devices/samsung-galaxy-s26-fe.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-18-pro-max-colors.png':
    '/devices/iphone-18-pro-max.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-18-pro-colors.png':
    '/devices/iphone-18-pro.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/f2607/gallery/uk-galaxy-z-fold8-ultra-f976-598708-sm-f976bdgbeub-553683282?$624_624_PNG$':
    '/devices/samsung-galaxy-z-fold-8-ultra.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/f2607/gallery/uk-galaxy-z-fold8-f971-598719-sm-f971blvbeub-553684946?$624_624_PNG$':
    '/devices/samsung-galaxy-z-fold-8.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/f2607/gallery/uk-galaxy-zflip8-f776-598745-sm-f776blggeub-553689155?$624_624_PNG$':
    '/devices/samsung-galaxy-z-flip-8.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/s2602/gallery/uk-galaxy-s26-ultra-s948-577114-sm-s948blbdeub-550747115?$624_624_PNG$':
    '/devices/samsung-galaxy-s26-ultra.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/s2602/gallery/uk-galaxy-s26-s947-578750-sm-s947blbdeub-550901625?$624_624_PNG$':
    '/devices/samsung-galaxy-s26-plus.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/s2602/gallery/uk-galaxy-s26-s942-578733-sm-s942blbgeub-550898986?$624_624_PNG$':
    '/devices/samsung-galaxy-s26.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-17e/iphone-17e-colors.png':
    '/devices/iphone-17e.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/sm-s731bdbdeub/gallery/uk-galaxy-s25-fe-sm-s731-sm-s731bdbdeub-548911024?$624_624_PNG$':
    '/devices/samsung-galaxy-s25-fe.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-17-pro-max-colors.png':
    '/devices/iphone-17-pro-max.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-17-pro-colors.png':
    '/devices/iphone-17-pro.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-air-colors.png':
    '/devices/iphone-air.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-17-colors.png':
    '/devices/iphone-17.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/f2507/gallery/uk-galaxy-z-fold7-f966-558765-sm-f966bdb4eub-547953055?$624_624_PNG$':
    '/devices/samsung-galaxy-z-fold-7.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/f2507/gallery/uk-galaxy-zflip7-f766-sm-f766bdbgeub-547697669?$624_624_PNG$':
    '/devices/samsung-galaxy-z-flip-7.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/f2507/gallery/uk-galaxy-z-flip7-fe-f761-sm-f761bzkgeub-547699792?$624_624_PNG$':
    '/devices/samsung-galaxy-z-flip-7-fe.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/ps_2504/gallery/uk-galaxy-s25-s937-sm-s937blbdeub-546085673?$624_624_PNG$':
    '/devices/samsung-galaxy-s25-edge.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/sm-s938bakdeub/gallery/uk-galaxy-s-sm-s938bakdeub-front-titanium-jetblack-548354855?$624_624_PNG$':
    '/devices/samsung-galaxy-s25-ultra.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2501/gallery/uk-galaxy-s25-s936-sm-s936bdbdeub-544652201?$624_624_PNG$':
    '/devices/samsung-galaxy-s25-plus.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2501/gallery/uk-galaxy-s25-s931-534000-sm-s931bdbdeub-544938716?$624_624_PNG$':
    '/devices/samsung-galaxy-s25.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-16e/iphone-16e-colors.png':
    '/devices/iphone-16e.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/sm-s721blbdeub/gallery/uk-galaxy-s24-fe-s721-sm-s721blbdeub-543678888?$624_624_PNG$':
    '/devices/samsung-galaxy-s24-fe.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-16-pro-max-colors.png':
    '/devices/iphone-16-pro-max.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-16-pro-colors.png':
    '/devices/iphone-16-pro.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-16-plus-colors.png':
    '/devices/iphone-16-plus.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-16-colors.png':
    '/devices/iphone-16.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2407/gallery/uk-galaxy-z-fold6-f956-512611-sm-f956bakbeub-542668080?$624_624_PNG$':
    '/devices/samsung-galaxy-z-fold-6.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2407/gallery/uk-galaxy-zflip6-f741-512601-sm-f741bakgeub-542660293?$624_624_PNG$':
    '/devices/samsung-galaxy-z-flip-6.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2401/gallery/uk-galaxy-s24-ultra-online-exclusive-491397-sm-s928blbgeub-539464566?$624_624_PNG$':
    '/devices/samsung-galaxy-s24-ultra.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2401/gallery/uk-galaxy-s24--online-exclusive-491391-sm-s926blbdeub-539463838?$624_624_PNG$':
    '/devices/samsung-galaxy-s24-plus.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2401/gallery/uk-galaxy-s24-online-exclusive-491388-sm-s921blbdeub-539463040?$624_624_PNG$':
    '/devices/samsung-galaxy-s24.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/sm-s711blgdeub/gallery/uk-galaxy-s23-fe-s711-sm-s711blgdeub-538686399?$624_624_PNG$':
    '/devices/samsung-galaxy-s23-fe.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/fall-2023-iphone-colors-iphone-15-pro-max.png':
    '/devices/iphone-15-pro-max.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/fall-2023-iphone-colors-iphone-15-pro.png':
    '/devices/iphone-15-pro.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/fall-2023-iphone-colors-iphone-15-plus.png':
    '/devices/iphone-15-plus.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/fall-2023-iphone-colors-iphone-15.png':
    '/devices/iphone-15.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2307/gallery/uk-galaxy-z-fold5-f946-466188-sm-f946blbbeub-537168146?$624_624_PNG$':
    '/devices/samsung-galaxy-z-fold-5.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2307/gallery/uk-galaxy-z-flip5-f731-sm-f731blggeub-537163284?$624_624_PNG$':
    '/devices/samsung-galaxy-z-flip-5.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2302/gallery/uk-galaxy-s23-s918-447009-sm-s918blbdeub-534886675?$624_624_PNG$':
    '/devices/samsung-galaxy-s23-ultra.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2302/gallery/uk-galaxy-s23-s916-447004-sm-s916blgdeub-534886211?$624_624_PNG$':
    '/devices/samsung-galaxy-s23-plus.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2302/gallery/uk-galaxy-s23-s911-447000-sm-s911blgdeub-534885942?$624_624_PNG$':
    '/devices/samsung-galaxy-s23.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-14-plus-colors-spring-2023.png':
    '/devices/iphone-14-plus.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-14-pro-max-colors.png':
    '/devices/iphone-14-pro-max.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-14-pro-colors.png':
    '/devices/iphone-14-pro.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-14-colors-spring-2023.png':
    '/devices/iphone-14.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2208/gallery/uk-galaxy-z-fold4-f936-430727-sm-f936bdrbeub-533325693?$624_624_PNG$':
    '/devices/samsung-galaxy-z-fold-4.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/sm-f721blbgeub/gallery/uk-galaxy-z-flip4-f721-sm-f721blbgeub-534229960?$624_624_PNG$':
    '/devices/samsung-galaxy-z-flip-4.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2202/gallery/uk-galaxy-s22-ultra-s908-sm-s908bdrdeub-530846360?$624_624_PNG$':
    '/devices/samsung-galaxy-s22-ultra.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2202/gallery/uk-galaxy-s22-plus-s906-sm-s906biddeub-530845400?$624_624_PNG$':
    '/devices/samsung-galaxy-s22-plus.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/2202/gallery/uk-galaxy-s22-s901-sm-s901biddeub-530845872?$624_624_PNG$':
    '/devices/samsung-galaxy-s22.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/sm-g990blgdeua/gallery/uk-galaxy-s21-fe-g990-sm-g990blgdeua-530600269?$624_624_PNG$':
    '/devices/samsung-galaxy-s21-fe-5g.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/2022-spring-iphone13-pro-max-colors.png':
    '/devices/iphone-13-pro-max.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/2022-spring-iphone13-pro-colors.png':
    '/devices/iphone-13-pro.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/2022-iphone13-mini-colors.png':
    '/devices/iphone-13-mini.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/2022-spring-iphone13-colors.png':
    '/devices/iphone-13.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/galaxy-s21/gallery/uk-galaxy-s21-ultra-5g-g988-sm-g998bdbdeua-368887859?$624_624_PNG$':
    '/devices/samsung-galaxy-s21-ultra.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/galaxy-s21/gallery/uk-galaxy-s21-5g-g996-sm-g996biddeua-368889243?$624_624_PNG$':
    '/devices/samsung-galaxy-s21-plus.webp',
  'https://images.samsung.com/is/image/samsung/p6pim/uk/galaxy-s21/gallery/uk-galaxy-s21-5g-g991-371424-sm-g991bzadeea-368871638?$624_624_PNG$':
    '/devices/samsung-galaxy-s21-5g.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-12-pro-max/iphone12-pro-max-colors.jpg':
    '/devices/iphone-12-pro-max.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/2021-iphone12-mini-colors.png':
    '/devices/iphone-12-mini.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-12-pro/iphone12-pro-colors.jpg':
    '/devices/iphone-12-pro.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/2021-iphone12-colors.png':
    '/devices/iphone-12.webp',
  'https://images.samsung.com/is/image/samsung/uk-galaxy-note20-ultra-5g-256gb-sm-n986-sm-n986bzkgeua-frontmysticblack-288381518?$624_624_PNG$':
    '/devices/samsung-galaxy-note-20-ultra.webp',
  'https://images.samsung.com/is/image/samsung/uk/galaxy-note20/gallery/uk-galaxy-note20-sm-n980-sm-n980fzageua-frontmysticgray-272499343?$624_624_PNG$':
    '/devices/samsung-galaxy-note-20.webp',
  'https://images.samsung.com/is/image/samsung/uk-galaxy-s20-ultra-sm-g988-5g-sm-g988bzadeua-frontcosmicgray-214107267?$624_624_PNG$':
    '/devices/samsung-galaxy-s20-ultra.webp',
  'https://images.samsung.com/is/image/samsung/uk-galaxy-s20-sm-g980-sm-g980flbdeua-frontcloudblue-214107534?$624_624_PNG$':
    '/devices/samsung-galaxy-s20.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/identify-iphone-11pro-max.jpg':
    '/devices/iphone-11-pro-max.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/identify-iphone-11pro.jpg':
    '/devices/iphone-11-pro.webp',
  'https://cdsassets.apple.com/live/7WUAS350/images/iphone/identify-iphone-11-colors.jpg':
    '/devices/iphone-11.webp',
};

/** The large photo at the top of the home page shows the phone in all its colours. */
const COLOURS = 'https://cdsassets.apple.com/live/7WUAS350/images/iphone/';
const HERO_IMAGES: Record<string, string> = {
  [`${COLOURS}iphone-17-pro-max-colors.png`]: '/images/phones/iphone-17-pro-max-colours.webp',
  [`${COLOURS}iphone-17-pro-colors.png`]: '/images/phones/iphone-17-pro-colours.webp',
  [`${COLOURS}iphone-16-pro-max-colors.png`]: '/images/phones/iphone-16-pro-max-colours.webp',
  [`${COLOURS}iphone-16-pro-colors.png`]: '/images/phones/iphone-16-pro-colours.webp',
};

export const FALLBACK_DEVICE_IMAGE = '/devices/placeholder.svg';

export function deviceImage(image?: string | null): string {
  if (!image) return FALLBACK_DEVICE_IMAGE;
  return STANDARD_IMAGES[image] || image;
}

const square = { width: 800, height: 800 };
/** A phone's photo for an <img>, see picture(). */
export const devicePicture = (image: string | null | undefined, space: string) => ({ ...square, ...picture(deviceImage(image), space) });
export const heroPicture = (image: string | null | undefined, space: string) => ({ ...square, ...picture(HERO_IMAGES[image || ''] || deviceImage(image), space) });

export function onDeviceImageError(event: { currentTarget: HTMLImageElement }) {
  const image = event.currentTarget;
  if (image.src.endsWith(FALLBACK_DEVICE_IMAGE)) return;
  image.removeAttribute('srcset');
  image.src = FALLBACK_DEVICE_IMAGE;
}
