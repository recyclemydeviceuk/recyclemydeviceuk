import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, Clock, ArrowLeft, ArrowUpRight, ChevronRight, Share2, Loader, User } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { BlogArticle, BlogPost, blogPath } from '../data/blog';
import Seo from '../seo/Seo';
import { useBuiltPageData } from '../seo/pageData';
import { SITE_URL } from '../seo/site';
import { blogAPI } from '../services/api';

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const built = useBuiltPageData(`/blog/${slug}`)?.article;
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
            limit: 3 
          });
          const filtered = (relatedResponse.data || []).filter((b: BlogPost) => b._id !== response.data._id);
          setRelatedBlogs(filtered.slice(0, 3));
        }
      } catch (err: any) {
        setError(err?.message || 'Failed to load blog post');
        console.error('Error fetching blog:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBlog();
    window.scrollTo(0, 0);
  }, [slug, built]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const handleShare = async () => {
    if (navigator.share && blog) {
      try {
        await navigator.share({
          title: blog.title,
          text: blog.excerpt,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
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
            <h2 className="text-2xl font-bold tracking-tight text-red-900 sm:text-3xl">Blog Post Not Found</h2>
            <p className="mt-3 text-sm text-red-700 sm:text-base">
              {error || 'The blog post you are looking for does not exist.'}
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

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title={blog.title}
        description={blog.excerpt}
        path={path}
        type="article"
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: blog.title, path },
        ]}
        schema={[
          {
            '@type': 'BlogPosting',
            headline: blog.title,
            description: blog.excerpt,
            image: blog.image,
            datePublished: blog.publishedAt,
            dateModified: blog.updatedAt || blog.publishedAt,
            author: blog.author ? { '@type': 'Person', name: blog.author } : { '@id': `${SITE_URL}/#organization` },
            publisher: { '@id': `${SITE_URL}/#organization` },
          },
        ]}
      />
      <Header />

      <main>
        {/* Intro */}
        <section className="site-container pt-6">
          <div className="rounded-4xl bg-brand-100 px-6 py-12 sm:px-12 sm:py-16">
            <nav aria-label="Breadcrumb" className="text-sm text-ink-600">
              <ol className="flex min-w-0 flex-wrap items-center gap-1">
                <li>
                  <Link to="/" className="inline-flex min-h-10 items-center transition-colors hover:text-brand-700">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-3.5 w-3.5" />
                </li>
                <li>
                  <Link to="/blog" className="inline-flex min-h-10 items-center transition-colors hover:text-brand-700">
                    Blog
                  </Link>
                </li>
                <li aria-hidden="true" className="hidden sm:block">
                  <ChevronRight className="h-3.5 w-3.5" />
                </li>
                <li aria-current="page" className="hidden min-w-0 max-w-xs truncate font-medium text-ink-1000 sm:block">
                  {blog.title}
                </li>
              </ol>
            </nav>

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
                {blog.views !== undefined && <span>{blog.views.toLocaleString()} views</span>}

                <button type="button" onClick={handleShare} className="btn-outline min-h-10 px-4 py-2 sm:ml-auto">
                  <Share2 className="h-4 w-4" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Image */}
        <div className="site-container pt-6">
          <div className="overflow-hidden rounded-4xl bg-ink-100">
            <img
              src={blog.image}
              alt={blog.title}
              className="h-56 w-full object-cover sm:h-80 md:h-96 lg:h-[28rem]"
            />
          </div>
        </div>

        {/* Content */}
        <section className="site-container py-12 sm:py-16">
          <article className="mx-auto max-w-3xl">
            <div
              className="prose-site break-words text-[15px] sm:text-base
                [&>*:first-child]:mt-0
                [&_p]:mb-5
                [&_h4]:mb-2 [&_h4]:mt-6 [&_h4]:font-bold [&_h4]:text-ink-1000
                [&_a]:font-semibold [&_a]:text-ink-1000 [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-4 [&_a:hover]:decoration-2
                [&_strong]:font-semibold [&_strong]:text-ink-1000
                [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6
                [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-6
                [&_li]:marker:text-ink-400
                [&_blockquote]:my-6 [&_blockquote]:rounded-r-2xl [&_blockquote]:border-l-4 [&_blockquote]:border-brand [&_blockquote]:bg-brand-50 [&_blockquote]:px-5 [&_blockquote]:py-4 [&_blockquote]:text-ink-800
                [&_code]:rounded-md [&_code]:bg-ink-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-sm [&_code]:text-ink-1000
                [&_img]:my-8 [&_img]:rounded-2xl
                [&_table]:my-6 [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto"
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

        {/* Related Posts */}
        {relatedBlogs.length > 0 && (
          <section className="site-container pb-12 sm:pb-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="section-title">Related articles</h2>
              <Link to="/blog" className="link-underline inline-flex min-h-10 items-center text-sm">
                View all articles
              </Link>
            </div>

            <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {relatedBlogs.map((post) => (
                <Link
                  key={post._id}
                  to={blogPath(post)}
                  className="group flex flex-col rounded-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:ring-offset-4"
                >
                  <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-ink-100 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-soft">
                    <img src={post.image} alt={post.title} className="h-full w-full object-cover" loading="lazy" />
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
              ))}
            </div>
          </section>
        )}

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
