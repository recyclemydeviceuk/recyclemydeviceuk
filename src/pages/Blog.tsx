import { useState, useEffect } from 'react';
import { Loader } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PageIntro from '../components/PageIntro';
import { blogAPI, customerAPI } from '../services/api';

interface BlogPost {
  _id: string;
  title: string;
  excerpt: string;
  category: string;
  image: string;
  publishedAt: string;
  readTime: number;
  slug: string;
  featured?: boolean;
  author?: string;
}

export default function Blog() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch blogs and categories
  useEffect(() => {
    const fetchBlogs = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const params = selectedCategory !== 'All' ? { category: selectedCategory } : {};
        const response: any = await blogAPI.getAll(params);
        setBlogPosts(response.data || []);
      } catch (err: any) {
        setError(err?.message || 'Failed to load blog posts');
        console.error('Error fetching blogs:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBlogs();
  }, [selectedCategory]);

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
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  };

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
    <div className="min-h-screen bg-night-950">
      <Header />

      <main>
        <PageIntro title="Blog" />

        <section className="site-container py-12 sm:py-16">
          {categories.length > 2 && (blogPosts.length > 0 || selectedCategory !== 'All') && (
            <div
              role="group"
              aria-label="Filter articles by category"
              className="scrollbar-hide -mx-4 mb-10 flex gap-6 overflow-x-auto px-4 sm:mx-0 sm:px-0"
            >
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={selectedCategory === category}
                  className={`flex-shrink-0 whitespace-nowrap border-b-2 pb-1 font-medium transition-colors ${
                    selectedCategory === category
                      ? 'border-brand text-white'
                      : 'border-transparent text-night-400 hover:text-white'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          )}

          {isLoading ? (
            <Loader className="h-8 w-8 animate-spin text-night-400" aria-label="Loading articles" />
          ) : error ? (
            <p className="text-red-300">{error}</p>
          ) : blogPosts.length === 0 ? (
            <p className="text-lg text-night-300">No articles yet. Check back soon.</p>
          ) : (
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {blogPosts.map((post: BlogPost) => (
                <Link key={post._id} to={`/blog/${post.slug || post._id}`} className="group block">
                  <div className="aspect-[16/10] overflow-hidden rounded-3xl bg-white/[0.04]">
                    <img src={post.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </div>
                  <h2 className="mt-4 text-xl font-bold leading-snug text-white transition-colors group-hover:text-brand">
                    {post.title}
                  </h2>
                  <p className="mt-2 text-sm text-night-400">{formatDate(post.publishedAt)}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="site-container border-t border-white/[0.08] py-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-2xl font-bold text-white">Get new articles by email</h2>
            <form onSubmit={handleSubscribe} className="w-full max-w-md">
              <div className="flex gap-3">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  required
                  disabled={isSubscribing}
                  className="field h-12 min-w-0 flex-1 rounded-full px-5"
                />
                <button type="submit" disabled={isSubscribing} className="btn-accent h-12">
                  {isSubscribing ? 'Subscribing...' : 'Subscribe'}
                </button>
              </div>
              {subscribeMessage && (
                <p
                  role="status"
                  className={`mt-3 text-sm ${subscribeMessage.type === 'success' ? 'text-brand' : 'text-red-300'}`}
                >
                  {subscribeMessage.text}
                </p>
              )}
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
