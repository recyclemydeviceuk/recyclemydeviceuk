import { ArrowRight, Check } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import FaqList from '../components/FaqList';
import Footer from '../components/Footer';
import Header from '../components/Header';
import PageExtras from '../components/page/PageExtras';
import PageHeading from '../components/page/PageHeading';
import { Guide, guidePath, GUIDES, GUIDES_UPDATED, GuideSection } from '../seo/guides';
import Seo, { Crumb } from '../seo/Seo';
import { absoluteUrl, SITE_URL } from '../seo/site';
import NotFound from './NotFound';
import { picture } from '../data/pictures';

const CRUMBS: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'Guides', path: '/guides' },
];

function GuideCard({ guide }: { guide: Guide }) {
  return (
    <Link to={guidePath(guide.slug)} className="group block">
      <img
        {...picture(guide.image, '(min-width: 1024px) 390px, (min-width: 640px) 50vw, 100vw')}
        alt=""
        loading="lazy"
        className="aspect-[4/3] w-full rounded-3xl object-cover"
      />
      <h3 className="mt-5 text-xl font-bold leading-snug text-ink-1000 transition-colors group-hover:text-brand-700">
        {guide.title}
      </h3>
      <p className="mt-2 leading-relaxed text-ink-600">{guide.description}</p>
    </Link>
  );
}

export function GuidesIndex() {
  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="Phone Selling Guides | Recycle My Device"
        description="Short, practical guides to selling an old phone: removing iCloud, wiping it, checking its condition, finding the IMEI and posting it safely."
        path="/guides"
        crumbs={CRUMBS}
      />
      <Header />
      <main className="site-container pt-6 sm:pt-10">
        <Breadcrumbs crumbs={CRUMBS} />
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">
          <PageHeading>
            Guides to selling your phone
          </PageHeading>
        </h1>
        <p className="mt-4 max-w-2xl text-ink-600 sm:text-lg">What to do before you post it, and how to get the price you were quoted.</p>
        <div className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-6">
          {GUIDES.map((guide) => (
            <GuideCard key={guide.slug} guide={guide} />
          ))}
        </div>
        <PageExtras inset={false} />
      </main>
      <Footer />
    </div>
  );
}

function Section({ section }: { section: GuideSection }) {
  return (
    <section className="mt-10 sm:mt-12">
      <h2 className="text-2xl font-bold tracking-tight text-ink-1000 sm:text-3xl">{section.heading}</h2>
      {section.text && <p className="mt-3 leading-relaxed text-ink-700 sm:text-lg">{section.text}</p>}
      {section.steps && (
        <ol className="mt-5 space-y-3">
          {section.steps.map((step, index) => (
            <li key={step} className="flex gap-4 rounded-2xl bg-ink-100 p-4 sm:p-5">
              <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                {index + 1}
              </span>
              <p className="self-center leading-relaxed text-ink-700">{step}</p>
            </li>
          ))}
        </ol>
      )}
      {section.points && (
        <ul className="mt-5 space-y-3">
          {section.points.map((point) => (
            <li key={point} className="flex gap-3 leading-relaxed text-ink-700 sm:text-lg">
              <Check aria-hidden="true" className="mt-1 h-5 w-5 flex-shrink-0 text-brand-700" />
              {point}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function GuidePage() {
  const { slug } = useParams<{ slug: string }>();
  const guide = GUIDES.find((candidate) => candidate.slug === slug);
  if (!guide) return <NotFound />;

  const path = guidePath(guide.slug);
  const crumbs = [...CRUMBS, { name: guide.title, path }];
  const index = GUIDES.indexOf(guide);
  const more = [1, 2, 3].map((step) => GUIDES[(index + step) % GUIDES.length]);

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title={guide.seoTitle}
        description={guide.description}
        path={path}
        type="article"
        crumbs={crumbs}
        schema={[
          {
            '@type': 'Article',
            headline: guide.title,
            description: guide.description,
            image: `${SITE_URL}${guide.image}`,
            datePublished: GUIDES_UPDATED,
            dateModified: GUIDES_UPDATED,
            author: { '@id': `${SITE_URL}/#organization` },
            publisher: { '@id': `${SITE_URL}/#organization` },
            mainEntityOfPage: absoluteUrl(path),
          },
          ...(guide.faqs
            ? [
                {
                  '@type': 'FAQPage',
                  mainEntity: guide.faqs.map(({ question, answer }) => ({
                    '@type': 'Question',
                    name: question,
                    acceptedAnswer: { '@type': 'Answer', text: answer },
                  })),
                },
              ]
            : []),
        ]}
      />
      <Header />
      <main className="site-container pt-6 sm:pt-10">
        <Breadcrumbs crumbs={crumbs} />
        <article className="mx-auto mt-6 max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl"><PageHeading>{guide.title}</PageHeading></h1>
          <p className="mt-5 text-lg leading-relaxed text-ink-600 sm:text-xl">{guide.intro}</p>
          {guide.summary && (
            <div className="mt-8 rounded-3xl bg-brand-50 p-6 ring-1 ring-inset ring-brand-200 sm:p-8">
              <h2 className="text-lg font-bold text-ink-1000">The short version</h2>
              <ul className="mt-4 space-y-3">
                {guide.summary.map((line) => (
                  <li key={line} className="flex gap-3 leading-relaxed text-ink-800">
                    <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-brand text-white">
                      <Check aria-hidden="true" className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <img
            {...picture(guide.image, '(min-width: 1024px) 800px, 100vw')}
            alt={guide.imageAlt}
            fetchPriority="high"
            className="mt-8 aspect-[3/2] w-full rounded-4xl object-cover"
          />
          {guide.sections.map((section) => (
            <Section key={section.heading} section={section} />
          ))}
          {guide.faqs && (
            <section className="mt-12 sm:mt-16">
              <h2 className="mb-5 text-2xl font-bold tracking-tight text-ink-1000 sm:text-3xl">Questions people ask</h2>
              <FaqList faqs={guide.faqs} />
            </section>
          )}
          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            {guide.links.map((link, position) => (
              <Link key={link.to} to={link.to} className={position === 0 ? 'btn-accent' : 'btn-outline'}>
                {link.label}
                {position === 0 && <ArrowRight aria-hidden="true" className="h-4 w-4" />}
              </Link>
            ))}
          </div>
        </article>

        <section className="pt-16 sm:pt-24" aria-labelledby="more-guides">
          <h2 id="more-guides" className="section-title mb-8">
            More guides
          </h2>
          <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-6">
            {more.map((other) => (
              <GuideCard key={other.slug} guide={other} />
            ))}
          </div>
        </section>
        <PageExtras inset={false} />
      </main>
      <Footer />
    </div>
  );
}
