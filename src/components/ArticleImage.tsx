import { Newspaper } from 'lucide-react';
import { BlogPost } from '../data/blog';
import { picture } from '../data/pictures';

interface ArticleImageProps {
  post: Pick<BlogPost, 'title' | 'image' | 'imageAlt'>;
  lazy?: boolean;
  /** How wide it is drawn, see picture(). */
  space?: string;
  className?: string;
}

/** An article's picture, or a plain green panel when it has none. */
export default function ArticleImage({ post, lazy, space = '(min-width: 1024px) 390px, (min-width: 640px) 50vw, 100vw', className = '' }: ArticleImageProps) {
  if (!post.image) {
    return (
      <span className="flex h-full min-h-40 w-full items-center justify-center bg-brand-100 text-brand-700">
        <Newspaper aria-hidden="true" className="h-12 w-12" strokeWidth={1.5} />
      </span>
    );
  }
  return (
    <img
      width={1200}
      height={800}
      {...picture(post.image, space)}
      alt={post.imageAlt || post.title}
      loading={lazy ? 'lazy' : undefined}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
