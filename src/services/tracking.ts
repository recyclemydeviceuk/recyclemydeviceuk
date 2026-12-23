import type { PayPeriod } from '../data/offer';
import { customerAPI } from './api';
import { ApiResult } from './apiTypes';

export interface TrackedOrder {
  orderNumber: string;
  device: { name: string; image: string };
  storage: string;
  condition: string;
  amount: number;
  postageOption: string;
  recycler: { id?: string; name: string; logo: string };
  /** What the recycler promised on the day of the order. */
  offerTerms?: { payPeriod?: PayPeriod; priceHeldDays?: number; returnFee?: number; conditionMeaning?: string } | null;
  /** The version of the recycler's terms the customer agreed to. 0 when it had none of its own. */
  termsVersion?: number | null;
  status: { name: string; label: string; /** The same in the customer's words. */ title: string; description: string; nextSteps: string };
  /** What the customer told us about posting their phone. */
  sent: { answer: 'yes' | 'no'; at: string } | null;
  trackingNumber: string;
  canAnswer: boolean;
  placedAt: string;
  /** When the postage pack was sent, if the customer asked for one. */
  packSentAt: string | null;
  receivedAt: string | null;
  completedAt: string | null;
}

const unwrap = (response: unknown) => {
  const { data } = response as ApiResult<TrackedOrder>;
  if (!data) throw new Error('No order came back');
  return data;
};

export const getTrackedOrder = async (orderNumber: string) =>
  unwrap(await customerAPI.orders.trackOrder(orderNumber));

export const tellRecyclerSent = async (orderNumber: string, answer: 'yes' | 'no', trackingNumber?: string) =>
  unwrap(await customerAPI.orders.answerSent(orderNumber, answer, trackingNumber));
