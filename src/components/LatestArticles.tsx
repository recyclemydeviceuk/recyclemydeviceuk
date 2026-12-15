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
          <span className="eyebrow">Blog</span>
          <h2 id="latest-articles" className="section-title mt-4">
            Resources and <span className="text-gradient">insights</span>
          </h2>
          <p className="mt-3 text-night-400">Tips and guides to help you get more for your old tech.</p>
        </div>
        <Link to="/blog" className="link-underline hidden whitespace-nowrap text-sm sm:inline">
          View all articles
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link
            key={post._id}
            to={`/blog/${post.slug || post._id}`}
            className="group block rounded-4xl border border-white/[0.07] bg-white/[0.02] p-3 pb-5 transition-colors hover:border-brand/30"
          >
            <div className="aspect-[16/10] overflow-hidden rounded-3xl bg-white/[0.04]">
              {post.image && (
                <img
                  src={post.image}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              )}
            </div>
            {post.category && <span className="tag mx-2 mt-4">{post.category}</span>}
            <h3 className="mx-2 mt-3 flex items-start justify-between gap-3 text-lg font-bold leading-snug text-white">
              <span className="line-clamp-2">{post.title}</span>
              <ArrowUpRight className="mt-0.5 h-5 w-5 flex-shrink-0 text-brand transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </h3>
            {post.excerpt && <p className="mx-2 mt-2 line-clamp-2 text-sm leading-relaxed text-night-400">{post.excerpt}</p>}
          </Link>
        ))}
      </div>

      <Link to="/blog" className="link-underline mt-6 inline-block text-sm sm:hidden">
        View all articles
      </Link>
    </section>
  );
}
