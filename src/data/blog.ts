export interface BlogPost {
  _id: string;
  title: string;
  excerpt: string;
  category: string;
  image?: string;
  imageAlt?: string;
  publishedAt: string;
  readTime: number;
  slug: string;
  featured?: boolean;
  author?: string;
}

export interface BlogArticle extends BlogPost {
  content: string;
  tags?: string[];
  metaTitle?: string;
  metaDescription?: string;
  canonical?: string;
  noindex?: boolean;
  faqs?: { question: string; answer: string }[];
  updatedAt?: string;
}

export const blogPath = (post: { slug?: string; _id: string }) => `/blog/${post.slug || post._id}`;
