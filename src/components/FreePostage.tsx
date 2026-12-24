import { picture } from '../data/pictures';
const OPTIONS = [
  {
    image: '/images/home/postage-label.webp',
    alt: 'Laptop and phone on a tidy white desk',
    title: 'Print our label',
    description: 'We email you a free prepaid label. Print it at home and stick it on any sturdy box.',
  },
  {
    image: '/images/home/postage-pack.webp',
    alt: 'Someone packing a small cardboard box at a table',
    title: 'Or ask for a postage pack',
    description: 'No printer? Choose the free pack at checkout and we’ll post the packaging to you.',
  },
  {
    image: '/images/home/postage-drop-off.webp',
    alt: 'Red post box on a British street',
    title: 'Drop it off',
    description: 'Hand it in at any Royal Mail location and keep your receipt until you’ve been paid.',
  },
];

/** The free ways to send a phone, told with photos. */
export default function FreePostage() {
  return (
    <section className="site-container py-16 sm:py-24" aria-labelledby="free-postage">
      <div className="mb-8 max-w-2xl sm:mb-10">
        <h2 id="free-postage" className="section-title">
          Sending it costs you nothing
        </h2>
        <p className="mt-3 text-ink-600 sm:text-lg">Every order comes with free, tracked postage.</p>
      </div>

      <div className="grid gap-8 md:grid-cols-3 md:gap-5 lg:gap-6">
        {OPTIONS.map(({ image, alt, title, description }) => (
          <div key={title}>
            <img
              {...picture(image, '(min-width: 768px) 390px, 100vw')}
              alt={alt}
              loading="lazy"
              className="aspect-[4/3] w-full rounded-3xl object-cover"
            />
            <h3 className="mt-5 text-xl font-bold text-ink-1000">{title}</h3>
            <p className="mt-2 leading-relaxed text-ink-600">{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
