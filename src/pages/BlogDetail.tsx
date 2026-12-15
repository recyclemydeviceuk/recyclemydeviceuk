import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Loader } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { blogAPI } from '../services/api';

interface BlogPost {
  _id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image: string;
  publishedAt: string;
  readTime: number;
  slug: string;
  author?: string;
  tags?: string[];
  views?: number;
}

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [relatedBlogs, setRelatedBlogs] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlog = async () => {
      if (!slug) return;
      
      setIsLoading(true);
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
  }, [slug]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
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
      <div className="min-h-screen bg-night-950">
        <Header />
        <div className="site-container flex items-center justify-center py-24">
          <Loader className="h-8 w-8 animate-spin text-white" aria-label="Loading article" />
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-night-950">
        <Header />
        <div className="site-container py-12 sm:py-16">
          <h1 className="text-4xl font-bold tracking-tight text-white">Article not found</h1>
          <Link to="/blog" className="btn-accent mt-8">
            Back to blog
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const prettyDate = formatDate(blog.publishedAt);

  return (
    <div className="min-h-screen bg-night-950">
      <Header />

      <main>
        <div className="site-container pt-12 sm:pt-20">
          <div className="mx-auto max-w-3xl">
            <h1 className="break-words font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">
              {blog.title}
            </h1>
            <p className="mt-4 text-night-400">
              <time dateTime={blog.publishedAt}>{prettyDate}</time>
            </p>
            {blog.image && (
              <img src={blog.image} alt="" className="mt-8 aspect-[16/9] w-full rounded-3xl object-cover" />
            )}
          </div>
        </div>

        {/* Content */}
        <section className="site-container py-12 sm:py-16">
          <article className="mx-auto max-w-3xl">
            <div
              className="prose-site break-words text-[15px] sm:text-base
                [&>*:first-child]:mt-0
                [&_p]:mb-5
                [&_h4]:mb-2 [&_h4]:mt-6 [&_h4]:font-bold [&_h4]:text-white
                [&_a]:font-semibold [&_a]:text-brand [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-4 [&_a:hover]:decoration-2
                [&_strong]:font-semibold [&_strong]:text-white
                [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6
                [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-6
                [&_li]:marker:text-brand
                [&_blockquote]:my-6 [&_blockquote]:rounded-r-2xl [&_blockquote]:border-l-4 [&_blockquote]:border-brand [&_blockquote]:bg-brand/10 [&_blockquote]:px-5 [&_blockquote]:py-4 [&_blockquote]:text-night-100
                [&_code]:rounded-md [&_code]:bg-white/[0.06] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-sm [&_code]:text-brand-200
                [&_img]:my-8 [&_img]:rounded-2xl
                [&_table]:my-6 [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />

            <button type="button" onClick={handleShare} className="btn-outline mt-10">
              Share
            </button>
          </article>
        </section>

        {relatedBlogs.length > 0 && (
          <section className="site-container" aria-labelledby="related-articles">
            <h2 id="related-articles" className="text-2xl font-bold text-white sm:text-3xl">
              Read next
            </h2>
            <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {relatedBlogs.map((post) => (
                <Link key={post._id} to={`/blog/${post.slug || post._id}`} className="group block">
                  <div className="aspect-[16/10] overflow-hidden rounded-3xl bg-white/[0.04]">
                    <img src={post.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold leading-snug text-white transition-colors group-hover:text-brand">
                    {post.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
