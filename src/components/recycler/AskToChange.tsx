import { Mail } from 'lucide-react';
import { useRecycler } from '../../contexts/RecyclerContext';
import { SUPPORT_EMAIL } from '../../seo/site';

interface AskToChangeProps {
  title: string;
  children: string;
  /** What the email is about, for example "company details". */
  about: string;
}

/** Recyclers can't edit what customers read about them. They email us, and an admin checks it and changes it. */
export default function AskToChange({ title, children, about }: AskToChangeProps) {
  const { profile, partnerId } = useRecycler();
  const subject = `Change our ${about}: ${profile?.companyName || 'recycler'} (${partnerId})`;

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-brand-50 p-4 ring-1 ring-inset ring-brand sm:p-5">
      <div className="flex min-w-0 flex-1 basis-72 items-start gap-3">
        <Mail aria-hidden="true" className="mt-0.5 h-5 w-5 flex-shrink-0 text-brand-700" />
        <div className="min-w-0">
          <h2 className="font-bold text-ink-1000">{title}</h2>
          <p className="mt-0.5 text-sm text-ink-700">
            {children} Write to <span className="break-words font-semibold text-ink-1000">{SUPPORT_EMAIL}</span>.
          </p>
        </div>
      </div>
      <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`} className="panel-btn panel-btn-primary">
        Email us
      </a>
    </section>
  );
}
