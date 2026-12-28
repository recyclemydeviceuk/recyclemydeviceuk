import { Check } from 'lucide-react';
import { POSTAGE } from '../data/postage';

interface PostageNotesProps {
  title: string;
  /** The lines to show above "Important". */
  lines: (keyof typeof POSTAGE)[];
  className?: string;
}

/** How a phone is posted and what Royal Mail pays if something goes wrong. */
export default function PostageNotes({ title, lines, className = '' }: PostageNotesProps) {
  return (
    <section className={`rounded-3xl bg-ink-100 p-5 sm:p-7 ${className}`}>
      <h2 className="text-lg font-bold tracking-tight text-ink-1000 sm:text-xl">{title}</h2>
      <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-700">
        {lines.map((line) => (
          <li key={line} className="flex items-start gap-3">
            <Check aria-hidden="true" className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-700" strokeWidth={3} />
            <span>{POSTAGE[line]}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 rounded-2xl bg-white p-4 text-sm leading-relaxed text-ink-700">
        <strong className="font-semibold text-ink-1000">Important:</strong> {POSTAGE.important}
      </p>
    </section>
  );
}
