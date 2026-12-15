import { ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { blogAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';

interface BlogPost {
  _id: string;
  title: string;
  excerpt?: string;
  category?: string;
  image?: string;
  slug?: string;
}

/** "Resources and insights": latest three blog posts. Hidden when there are none. */
export default function LatestArticles() {
  const [posts, setPosts] = useState<BlogPost[]>([]);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = (await blogAPI.getAll({ limit: 3 })) as unknown as ApiResult<BlogPost[]>;
        setPosts(Array.isArray(response?.data) ? response.data.slice(0, 3) : []);
      } catch (error) {
        console.error('Error fetching blog posts:', error);
      }
    };

    fetchPosts();
  }, []);

  if (posts.length === 0) return null;

  return (
    <section className="site-container py-14 sm:py-20" aria-labelledby="latest-articles">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 id="latest-articles" className="section-title">
            Resources and Insights
          </h2>
          <p className="mt-2 text-ink-600">Tips and guides to help you get more for your old tech.</p>
        </div>
        <Link to="/blog" className="link-underline hidden whitespace-nowrap text-sm sm:inline">
          View all articles
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link key={post._id} to={`/blog/${post.slug || post._id}`} className="group block">
            <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-ink-100">
              {post.image && (
                <img
                  src={post.image}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              )}
            </div>
            {post.category && <span className="tag mt-4">{post.category}</span>}
            <h3 className="mt-3 flex items-start justify-between gap-3 text-lg font-bold leading-snug text-ink-1000">
              <span className="line-clamp-2">{post.title}</span>
              <ArrowUpRight className="mt-0.5 h-5 w-5 flex-shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </h3>
            {post.excerpt && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-600">{post.excerpt}</p>}
          </Link>
        ))}
      </div>

      <Link to="/blog" className="link-underline mt-6 inline-block text-sm sm:hidden">
        View all articles
      </Link>
    </section>
  );
}
