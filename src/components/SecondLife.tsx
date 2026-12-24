import { Link } from 'react-router-dom';
import { picture } from '../data/pictures';

/** What happens to a phone after it is sold: large photo, smaller photo and a solid green tile. */
export default function SecondLife() {
  return (
    <section className="site-container py-16 sm:py-24" aria-labelledby="second-life">
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-3 lg:grid-rows-[300px,300px]">
        <div className="relative flex min-h-[520px] items-end overflow-hidden rounded-4xl lg:col-span-2 lg:row-span-2 lg:min-h-0">
          <img
            {...picture('/images/home/forest.webp', '(min-width: 1024px) 800px, 200vw')}
            alt="Path winding through a green woodland"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="relative m-3 max-w-md rounded-3xl bg-white p-6 sm:m-6 sm:p-8">
            <h2 id="second-life" className="text-2xl font-bold tracking-tight text-ink-1000 sm:text-3xl">
              Your old phone has another life in it
            </h2>
            <p className="mt-3 leading-relaxed text-ink-600">
              A phone in a drawer helps nobody. Sell it and it can go to someone who needs one, or give its parts to
              keep another phone going.
            </p>
          </div>
        </div>

        <div className="relative min-h-[260px] overflow-hidden rounded-4xl lg:min-h-0">
          <img
            {...picture('/images/home/phone-repair.webp', '(min-width: 1024px) 450px, 100vw')}
            alt="Technician repairing an opened phone"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between gap-6 rounded-4xl bg-brand p-6 text-white sm:p-8">
          <p className="text-2xl font-bold leading-tight tracking-tight">
            Wiped, checked, then refurbished or recycled for parts.
          </p>
          <Link to="/sell-your-phone" className="btn-white self-start">
            Sell my phone
          </Link>
        </div>
      </div>
    </section>
  );
}
