export interface BlogPost {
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

export interface BlogArticle extends BlogPost {
  content: string;
  tags?: string[];
  views?: number;
  updatedAt?: string;
}

export const blogPath = (post: { slug?: string; _id: string }) => `/blog/${post.slug || post._id}`;
