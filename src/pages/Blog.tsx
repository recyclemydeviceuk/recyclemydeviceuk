import { useState, useEffect } from 'react';
import { Calendar, Clock, ArrowUpRight, ChevronRight, Loader } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import PageExtras from '../components/page/PageExtras';
import PageHeading from '../components/page/PageHeading';
import ArticleImage from '../components/ArticleImage';
import Footer from '../components/Footer';
import { BlogPost, blogPath } from '../data/blog';
import Seo from '../seo/Seo';
import { useBuiltPageData } from '../seo/pageData';
import { blogAPI, customerAPI } from '../services/api';

export default function Blog() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const builtPosts = useBuiltPageData('/blog')?.posts;
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(builtPosts || []);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [isLoading, setIsLoading] = useState(!builtPosts);
  const [error, setError] = useState<string | null>(null);

  // Fetch blogs and categories
  useEffect(() => {
    const fetchBlogs = async () => {
      setIsLoading(selectedCategory !== 'All' || !builtPosts);
      setError(null);

      try {
        const params = { limit: 100, ...(selectedCategory !== 'All' && { category: selectedCategory }) };
        const response: any = await blogAPI.getAll(params);
        setBlogPosts(response.data || []);
      } catch (err: any) {
        // The articles that came with the page stay
        if (selectedCategory !== 'All' || !builtPosts) setError(err?.message || 'Please try again in a moment.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBlogs();
  }, [selectedCategory, builtPosts]);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response: any = await blogAPI.getCategories();
        setCategories(['All', ...(response.data || [])]);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };

    fetchCategories();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });
  };

  // The newest featured article leads the page; the rest stay in the list
  const featuredPost = blogPosts.find(post => post.featured);
  const latestPosts = blogPosts.filter(post => post !== featuredPost);

  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscribeMessage, setSubscribeMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setSubscribeMessage({ type: 'error', text: 'Please enter your email address' });
      return;
    }

    setIsSubscribing(true);
    setSubscribeMessage(null);

    try {
      await customerAPI.contact.subscribeNewsletter(email);
      setSubscribeMessage({
        type: 'success',
        text: 'Successfully subscribed! Check your email for confirmation.'
      });
      setEmail('');
    } catch (error: any) {
      setSubscribeMessage({
        type: 'error',
        text: error?.message || 'Failed to subscribe. Please try again.'
      });
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="Phone Recycling Blog | Recycle My Device"
        description="News and advice on selling, recycling and looking after your phone from the Recycle My Device team."
        path="/blog"
        noindex={!isLoading && blogPosts.length === 0}
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
        ]}
      />
      <Header />

      <main>
        {/* Intro */}
        <section className="site-container pt-6">
          <div className="rounded-4xl bg-brand-100 px-6 py-12 sm:px-12 sm:py-16">
            <nav aria-label="Breadcrumb" className="text-sm text-ink-600">
              <ol className="flex flex-wrap items-center gap-1">
                <li>
                  <Link to="/" className="inline-flex min-h-10 items-center transition-colors hover:text-brand-700">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-3.5 w-3.5" />
                </li>
                <li aria-current="page" className="font-medium text-ink-1000">
                  Blog
                </li>
              </ol>
            </nav>

            <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">
              <PageHeading>
                Recycle My Device <span className="text-ink-800">Blog</span>
              </PageHeading>
            </h1>
            <p className="mt-4 max-w-2xl text-base text-ink-600 sm:text-lg">
              Tips, guides, and insights on phone recycling, selling your devices, and sustainability.
            </p>
          </div>
        </section>

        <section className="site-container py-12 sm:py-16">
          {/* Category filters */}
          <div
            role="group"
            aria-label="Filter articles by category"
            className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            {categories.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={isActive}
                  className={`pill min-h-10 flex-shrink-0 whitespace-nowrap ${isActive ? 'pill-on' : 'pill-off'}`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="mt-10 sm:mt-12">
            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-20">
                <Loader className="h-8 w-8 animate-spin text-ink-1000" aria-label="Loading articles" />
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                <p className="text-sm text-red-800 sm:text-base">{error}</p>
              </div>
            )}

            {/* Featured Article */}
            {!isLoading && !error && featuredPost && selectedCategory === 'All' && (
              <Link
                to={blogPath(featuredPost)}
                className="card group mb-12 grid gap-6 p-4 transition-colors hover:border-ink-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-200 sm:mb-16 sm:p-5 md:grid-cols-2 md:gap-10"
              >
                <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-ink-100 md:aspect-auto md:min-h-[360px]">
                  <ArticleImage post={featuredPost} space="(min-width: 1024px) 600px, 100vw" className="transition-transform duration-500 group-hover:scale-[1.03]" />
                </div>

                <div className="flex flex-col justify-center px-1 pb-2 sm:px-2 md:py-6 md:pr-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">
                      Featured
                    </span>
                    <span className="tag">{featuredPost.category}</span>
                  </div>

                  <h2 className="mt-4 text-2xl font-bold leading-tight tracking-tight text-ink-1000 sm:text-3xl lg:text-4xl">
                    {featuredPost.title}
                  </h2>

                  <p className="mt-4 text-base leading-relaxed text-ink-600">{featuredPost.excerpt}</p>

                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      {formatDate(featuredPost.publishedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4" />
                      {featuredPost.readTime} min read
                    </span>
                  </div>

                  <span className="link-underline mt-6 inline-flex min-h-10 items-center gap-1.5 self-start">
                    Read article
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            )}

            {/* Latest Articles */}
            {!isLoading && !error && (
              <div>
                <h2 className="section-title">Latest articles</h2>

                {blogPosts.length === 0 ? (
                  <div className="card-muted mt-8 px-6 py-12 text-center">
                    <p className="text-sm text-ink-600 sm:text-base">No blog posts found.</p>
                  </div>
                ) : (
                  <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                    {(selectedCategory === 'All' ? latestPosts : blogPosts).map((post) => (
                      <Link
                        key={post._id}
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

                          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-4 text-xs text-ink-500">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5" />
                              {formatDate(post.publishedAt)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5" />
                              {post.readTime} min read
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Newsletter Section */}
        <section className="site-container pb-12 sm:pb-16">
          <div className="rounded-4xl bg-brand px-6 py-12 text-white sm:px-12 sm:py-16">
            <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
              <div>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">Stay updated</h2>
                <p className="mt-3 max-w-xl text-base font-medium text-white">
                  Subscribe to our newsletter for the latest tips, market insights, and recycling news delivered to your inbox.
                </p>
              </div>

              <form onSubmit={handleSubscribe} className="w-full">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    disabled={isSubscribing}
                    className="min-h-12 w-full min-w-0 flex-1 rounded-full border-0 bg-white px-5 text-sm text-ink-1000 placeholder:text-ink-400 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-200 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <button type="submit" disabled={isSubscribing} className="btn-white min-h-12 whitespace-nowrap px-8">
                    {isSubscribing ? 'Subscribing...' : 'Subscribe'}
                  </button>
                </div>

                {subscribeMessage && (
                  <div
                    role="status"
                    className={`mt-4 rounded-2xl px-4 py-3 text-sm ${
                      subscribeMessage.type === 'success'
                        ? 'bg-brand-100 text-brand-700'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {subscribeMessage.text}
                  </div>
                )}
              </form>
            </div>
          </div>
        </section>
        <PageExtras />
      </main>

      <Footer />
    </div>
  );
}
