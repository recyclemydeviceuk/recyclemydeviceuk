import { Newspaper } from 'lucide-react';
import { BlogPost } from '../data/blog';

interface ArticleImageProps {
  post: Pick<BlogPost, 'title' | 'image' | 'imageAlt'>;
  lazy?: boolean;
  className?: string;
}

/** An article's picture, or a plain green panel when it has none. */
export default function ArticleImage({ post, lazy, className = '' }: ArticleImageProps) {
  if (!post.image) {
    return (
      <span className="flex h-full min-h-40 w-full items-center justify-center bg-brand-100 text-brand-700">
        <Newspaper aria-hidden="true" className="h-12 w-12" strokeWidth={1.5} />
      </span>
    );
  }
  return (
    <img
      src={post.image}
      alt={post.imageAlt || post.title}
      loading={lazy ? 'lazy' : undefined}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
