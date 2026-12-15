const TONES: Record<string, string> = {
  completed: 'text-brand',
  approved: 'text-brand',
  active: 'text-brand',
  accepted: 'text-brand',
  paid: 'text-brand',
  published: 'text-brand',
  responded: 'text-brand',
  new: 'text-yellow-300',
  pending: 'text-yellow-300',
  counter_offer_pending: 'text-yellow-300',
  draft: 'text-yellow-300',
  cancelled: 'text-red-300',
  rejected: 'text-red-300',
  declined: 'text-red-300',
  failed: 'text-red-300',
};

/** A status as coloured text, with no badge around it. */
export default function StatusText({ status, label }: { status?: string; label?: string }) {
  if (!status) return null;
  const text = label || status.replace(/[_-]/g, ' ');
  return (
    <span className={`whitespace-nowrap text-sm font-medium ${TONES[status.toLowerCase()] || 'text-night-300'}`}>
      {text.charAt(0).toUpperCase() + text.slice(1)}
    </span>
  );
}
