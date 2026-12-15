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

/** Latest three blog posts. Hidden when there are none. */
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
      <div className="mb-8 flex items-center justify-between gap-4">
        <h2 id="latest-articles" className="section-title">
          From the blog
        </h2>
        <Link to="/blog" className="link-underline whitespace-nowrap text-sm">
          View all
        </Link>
      </div>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link key={post._id} to={`/blog/${post.slug || post._id}`} className="group block">
            <div className="aspect-[16/10] overflow-hidden rounded-xl bg-night-900">
              {post.image && <img src={post.image} alt="" loading="lazy" className="h-full w-full object-cover" />}
            </div>
            {post.category && <p className="mt-4 text-sm text-night-400">{post.category}</p>}
            <h3 className="mt-1 line-clamp-2 text-lg font-semibold leading-snug text-white group-hover:text-brand">
              {post.title}
            </h3>
            {post.excerpt && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-night-300">{post.excerpt}</p>}
          </Link>
        ))}
      </div>
    </section>
  );
}
