import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, Clock, ArrowLeft, ArrowUpRight, Share2, Loader, User } from 'lucide-react';
import Header from '../components/Header';
import Breadcrumbs from '../components/Breadcrumbs';
import { Articles, Questions } from '../components/page/Parts';
import PhoneTile from '../components/PhoneTile';
import { ARTICLE_STYLE } from '../components/articleStyle';
import Footer from '../components/Footer';
import { BlogArticle, BlogPost, blogPath } from '../data/blog';
import Seo from '../seo/Seo';
import { articleFaqs, articleSchema } from '../seo/articleSchema';
import { faqSchema } from '../seo/managed';
import { useBuiltPageData, useCurrentPage } from '../seo/pageData';
import { topPrice } from '../seo/prices';
import { picture } from '../data/pictures';
import { blogAPI } from '../services/api';
import { useLivePrices } from '../services/livePrices';

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const built = useBuiltPageData(`/blog/${slug}`)?.article;
  const { data: page } = useCurrentPage();
  const phones = page?.phones || [];
  const prices = useLivePrices(page?.prices);
  const [blog, setBlog] = useState<BlogArticle | null>(built || null);
  const [relatedBlogs, setRelatedBlogs] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(!built);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlog = async () => {
      if (!slug) return;
      
      setIsLoading(!built);
      setError(null);
      
      try {
        const response: any = await blogAPI.getById(slug);
        setBlog(response.data);
        
        // Fetch related blogs
        if (response.data?.category) {
          const relatedResponse: any = await blogAPI.getAll({ 
            category: response.data.category,
            limit: 4 
          });
          const filtered = (relatedResponse.data || []).filter((b: BlogPost) => b._id !== response.data._id);
          setRelatedBlogs(filtered.slice(0, 3));
        }
      } catch (err: any) {
        // An article that came with the page stays, unless it has been taken down since
        if (!built || err?.status === 404) setError(err?.message || 'Please try again in a moment.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBlog();
    window.scrollTo(0, 0);
  }, [slug, built]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });
  };

  const handleShare = async () => {
    if (navigator.share && blog) {
      try {
        await navigator.share({
          title: blog.title,
          text: blog.excerpt,
          url: window.location.href,
        });
      } catch {
        // They closed the share menu
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="site-container flex items-center justify-center py-24">
          <Loader className="h-8 w-8 animate-spin text-ink-1000" aria-label="Loading article" />
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="site-container py-12 sm:py-16">
          <div className="mx-auto max-w-2xl rounded-4xl border border-red-200 bg-red-50 px-6 py-12 text-center sm:px-12">
            <h2 className="text-2xl font-bold tracking-tight text-red-900 sm:text-3xl">We couldn’t open this article</h2>
            <p className="mt-3 text-sm text-red-700 sm:text-base">
              {error || 'It may have been moved or taken down.'}
            </p>
            <Link to="/blog" className="btn-accent mt-6">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Blog</span>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const prettyDate = formatDate(blog.publishedAt);
  const path = blogPath(blog);
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: blog.title, path },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title={blog.metaTitle || blog.title}
        description={blog.metaDescription || blog.excerpt}
        path={path}
        type="article"
        crumbs={crumbs}
        canonical={blog.canonical || undefined}
        noindex={blog.noindex}
        image={blog.image}
        schema={[articleSchema(blog), ...(articleFaqs(blog).length > 0 ? [faqSchema(articleFaqs(blog))] : [])]}
      />
      <Header />

      <main>
        {/* Intro */}
        <section className="site-container pt-6">
          <div className="rounded-4xl bg-brand-100 px-6 py-12 sm:px-12 sm:py-16">
            <Breadcrumbs crumbs={crumbs} />

            <div className="mt-4 max-w-4xl">
              <span className="tag bg-white">{blog.category}</span>

              <h1 className="mt-4 break-words text-3xl font-bold leading-tight tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">
                {blog.title}
              </h1>

              {/* Meta Information */}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-ink-500">
                {blog.author && (
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-4 w-4" />
                    <span className="font-medium text-ink-800">{blog.author}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  <time dateTime={blog.publishedAt}>{prettyDate}</time>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  {blog.readTime} min read
                </span>

                <button type="button" onClick={handleShare} className="btn-outline min-h-10 px-4 py-2 sm:ml-auto">
                  <Share2 className="h-4 w-4" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Image */}
        {blog.image && (
          <div className="site-container pt-6">
            <div className="overflow-hidden rounded-4xl bg-ink-100">
              <img
                width={1200}
                height={800}
                {...picture(blog.image, '(min-width: 1240px) 1176px, 100vw')}
                alt={blog.imageAlt || blog.title}
                fetchPriority="high"
                className="h-56 w-full object-cover sm:h-80 md:h-96 lg:h-[28rem]"
              />
            </div>
          </div>
        )}

        {/* Content */}
        <section className="site-container py-12 sm:py-16">
          <article className="mx-auto max-w-3xl">
            <div
              className={ARTICLE_STYLE}
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />

            {/* Tags */}
            {blog.tags && blog.tags.length > 0 && (
              <div className="mt-10 border-t border-ink-200 pt-8">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-500">Tags</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {blog.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center rounded-full border border-ink-200 bg-white px-3 py-1.5 text-sm font-medium text-ink-800"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-ink-200 pt-8">
              <button type="button" onClick={() => navigate('/blog')} className="btn-outline">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Blog</span>
              </button>
              <button type="button" onClick={handleShare} className="btn-outline">
                <Share2 className="h-4 w-4" />
                <span>Share</span>
              </button>
            </div>
          </article>
        </section>

        <div className="site-container pb-12 sm:pb-16">
          <Questions id="article-questions" title="Questions" faqs={blog.faqs} className="mx-auto mb-16 max-w-3xl" />
          {phones.length > 0 && (
            <section className="mb-16" aria-labelledby="article-phones">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <h2 id="article-phones" className="section-title">
                  What is yours worth?
                </h2>
                <Link to="/sell-your-phone" className="link-underline inline-flex min-h-10 items-center text-sm">
                  See every phone
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {phones.map((phone) => (
                  <PhoneTile key={phone._id} device={phone} price={topPrice(prices[phone._id])} />
                ))}
              </div>
            </section>
          )}
          <Articles id="related-articles" title="Related articles" posts={page?.posts || relatedBlogs} className="" />
        </div>

        {/* Call to Action */}
        <section className="site-container pb-12 sm:pb-16">
          <div className="flex flex-col items-start gap-6 rounded-4xl bg-brand px-6 py-12 text-white sm:px-12 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">Ready to recycle your device?</h2>
              <p className="mt-3 text-base font-medium text-white">
                Get an instant quote for your old phone and help create a more sustainable future.
              </p>
            </div>
            <Link to="/sell-your-phone" className="btn-white flex-shrink-0 px-8 py-3.5 text-base">
              Get Instant Quote
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
