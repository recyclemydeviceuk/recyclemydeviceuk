import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { blogAPI } from '../services/api';
import { ApiResult } from '../services/apiTypes';

interface BlogPost {
  _id: string;
  title: string;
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
    <section className="site-container py-16 sm:py-24" aria-labelledby="latest-articles">
      <h2 id="latest-articles" className="section-title mb-8">
        From the blog
      </h2>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link key={post._id} to={`/blog/${post.slug || post._id}`} className="group block">
            {post.image && (
              <div className="aspect-[16/10] overflow-hidden rounded-3xl bg-white/[0.04]">
                <img src={post.image} alt="" loading="lazy" className="h-full w-full object-cover" />
              </div>
            )}
            <h3 className="mt-4 text-lg font-bold leading-snug text-white transition-colors group-hover:text-brand">
              {post.title}
            </h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
