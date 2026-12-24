import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BlogPost, blogPath } from '../../data/blog';
import { Guide, guidePath } from '../../seo/guides';
import { LinkItem } from '../../seo/managed';
import ArticleImage from '../ArticleImage';
import { ARTICLE_STYLE } from '../articleStyle';
import FaqList, { Faq } from '../FaqList';
import { picture } from '../../data/pictures';

/** Sections that pages share. None of them draw anything when they have nothing to show. */

interface TitledProps {
  id: string;
  title: string;
  className?: string;
}

const SPACE = 'mt-16 sm:mt-24';

/** Text written in the panel, with a picture beside it when there is one. The server has already made the HTML safe. */
export function WrittenText({ html, image, imageAlt = '', className = SPACE }: { html?: string; image?: string; imageAlt?: string; className?: string }) {
  if (!html && !image) return null;
  const text = html && <div className={`max-w-3xl ${ARTICLE_STYLE}`} dangerouslySetInnerHTML={{ __html: html }} />;
  if (!image) return <section className={className}>{text}</section>;
  return (
    <section className={`${className} grid grid-cols-1 gap-8 ${html ? 'lg:grid-cols-[1.4fr,1fr] lg:gap-12' : ''}`}>
      {text}
      <img width={1200} height={800} {...picture(image, '(min-width: 1024px) 500px, 100vw')} alt={imageAlt} loading="lazy" className="w-full self-start rounded-3xl bg-ink-100 object-cover lg:sticky lg:top-28" />
    </section>
  );
}

export function Questions({ id, title, faqs = [], className = SPACE }: TitledProps & { faqs?: Faq[] }) {
  if (faqs.length === 0) return null;
  return (
    <section className={className} aria-labelledby={id}>
      <h2 id={id} className="section-title mb-6">
        {title}
      </h2>
      <FaqList faqs={faqs} />
    </section>
  );
}

const PILL = 'pill pill-off min-h-11 gap-1.5';

/** Links as buttons. Ones to other websites open in a new tab. */
export function LinkPills({ id, title, links = [], className = SPACE }: TitledProps & { links?: LinkItem[] }) {
  if (links.length === 0) return null;
  return (
    <section className={className} aria-labelledby={id}>
      <h2 id={id} className="section-title mb-6">
        {title}
      </h2>
      <ul className="flex flex-wrap gap-2 sm:gap-3">
        {links.map(({ label, url }) => (
          <li key={`${label}${url}`}>
            {url.startsWith('/') ? (
              <Link to={url} className={PILL}>
                {label}
              </Link>
            ) : (
              <a href={url} target="_blank" rel="noopener" className={PILL}>
                {label}
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ArticleCard({ post }: { post: BlogPost }) {
  return (
    <Link
      to={blogPath(post)}
      className="group flex flex-col rounded-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:ring-offset-4"
    >
      <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-ink-100 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-soft">
        <ArticleImage post={post} lazy />
      </div>
      <div className="mt-4 flex flex-1 flex-col">
        <span className="tag self-start">{post.category}</span>
        <h3 className="mt-3 flex items-start justify-between gap-3 text-lg font-bold leading-snug tracking-tight text-ink-1000">
          <span className="line-clamp-2">{post.title}</span>
          <ArrowUpRight className="mt-0.5 h-5 w-5 flex-shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-600">{post.excerpt}</p>
      </div>
    </Link>
  );
}

export function Articles({ id, title, posts = [], className = SPACE }: TitledProps & { posts?: BlogPost[] }) {
  if (posts.length === 0) return null;
  return (
    <section className={className} aria-labelledby={id}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id={id} className="section-title">
          {title}
        </h2>
        <Link to="/blog" className="link-underline inline-flex min-h-10 items-center text-sm">
          View all articles
        </Link>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <ArticleCard key={post._id} post={post} />
        ))}
      </div>
    </section>
  );
}

/** Small picture and title for each guide. */
export function GuideLinks({ id, title, guides, className = SPACE }: TitledProps & { guides: Guide[] }) {
  if (guides.length === 0) return null;
  return (
    <section className={className} aria-labelledby={id}>
      <h2 id={id} className="section-title mb-6">
        {title}
      </h2>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {guides.map((guide) => (
          <li key={guide.slug}>
            <Link to={guidePath(guide.slug)} className="group card flex h-full items-center gap-4 p-3 transition-colors hover:border-brand lg:flex-col lg:items-stretch lg:gap-0">
              <img {...picture(guide.image, '(min-width: 1024px) 280px, 80px')} alt="" loading="lazy" className="h-16 w-20 flex-shrink-0 rounded-xl object-cover lg:aspect-[4/3] lg:h-auto lg:w-full" />
              <span className="text-sm font-semibold leading-snug text-ink-1000 group-hover:text-brand-700 lg:px-1 lg:pb-1 lg:pt-3">{guide.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
