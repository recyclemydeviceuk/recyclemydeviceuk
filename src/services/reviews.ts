import { RecycleScore } from '../seo/prices';
import { customerAPI } from './api';
import { ApiResult } from './apiTypes';

export interface SiteReview {
  id: string;
  /** First name and initial only, for example "Sarah K." */
  name: string;
  rating: number;
  comment: string;
  date: string;
  /** The day the order was placed. */
  soldOn?: string | null;
  phone: string;
  phoneImage: string;
  storage: string;
  condition: string;
  recycler: { id?: string; name: string; logo: string };
  reply: string;
}

export interface ReviewsData {
  /** The average is null until the first review is approved. */
  score: { average: number | null; count: number; stars: { rating: number; count: number }[] };
  reviews: SiteReview[];
}

export interface ReviewsPage extends ReviewsData {
  pages: number;
  total: number;
}

interface ReviewFilters {
  recyclerId?: string;
  rating?: number;
  page?: number;
  limit?: number;
}

export async function getReviews(filters: ReviewFilters = {}): Promise<ReviewsPage> {
  const response = (await customerAPI.reviews.getAll(filters)) as unknown as ApiResult<ReviewsData>;
  if (!response.data) throw new Error('No reviews came back');
  return { ...response.data, pages: response.pagination?.pages || 1, total: response.pagination?.total || 0 };
}

export const countLabel = (count: number) => `${count.toLocaleString('en-GB')} ${count === 1 ? 'review' : 'reviews'}`;

/** One word for a score, as shown beside the stars. */
export function scoreWord({ average }: Pick<RecycleScore, 'average'>): string {
  if (average >= 4.5) return 'Excellent';
  if (average >= 4) return 'Very good';
  if (average >= 3) return 'Good';
  if (average >= 2) return 'Fair';
  return 'Poor';
}
