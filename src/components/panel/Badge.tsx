import { ReactNode } from 'react';

const TONES = {
  green: 'bg-brand-100 text-brand-700',
  grey: 'bg-ink-100 text-ink-700',
  red: 'bg-red-50 text-red-700',
  outline: 'border border-ink-300 text-ink-700',
};

export type Tone = keyof typeof TONES;

export default function Badge({ tone = 'grey', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${TONES[tone]}`}>{children}</span>
  );
}

const STATUS_TONES: Record<string, Tone> = {
  completed: 'green',
  paid: 'green',
  processing: 'outline',
  device_inspected: 'outline',
  counter_offer_pending: 'outline',
  payment_pending: 'outline',
  customer_action_required: 'outline',
  customer_actioned: 'outline',
  cancelled: 'red',
  failed: 'red',
  payment_failed: 'red',
  revalue_rejected: 'red',
};

/** Colour for an order or payment status. Ones that are only waiting, and ones an admin adds later, are grey. */
export const statusTone = (status: string): Tone => STATUS_TONES[status] || 'grey';

/** Has the customer said they posted the phone? */
export function SentBadge({ answer }: { answer?: 'yes' | 'no' }) {
  if (answer === 'yes') return <Badge tone="green">Yes, sent</Badge>;
  if (answer === 'no') return <Badge tone="outline">Not yet</Badge>;
  return <Badge>No answer</Badge>;
}
