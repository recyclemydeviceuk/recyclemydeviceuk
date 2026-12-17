import { Plus } from 'lucide-react';
import { ReactNode } from 'react';

export interface Faq {
  question: string;
  answer: string;
}

/** One question that opens on tap. The answer is always in the page, so search engines can read it. */
export function FaqItem({ question, children }: { question: string; children: ReactNode }) {
  return (
    <details className="group card overflow-hidden open:border-ink-100 open:bg-ink-100">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-ink-1000 sm:px-6 sm:py-5 [&::-webkit-details-marker]:hidden">
        <h3 className="text-base">{question}</h3>
        <span
          aria-hidden="true"
          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-ink-100 text-ink-1000 group-open:bg-brand group-open:text-white"
        >
          <Plus className="h-4 w-4 transition-transform duration-200 group-open:rotate-45" />
        </span>
      </summary>
      <div className="px-5 pb-5 leading-relaxed text-ink-600 sm:px-6 sm:pb-6">{children}</div>
    </details>
  );
}

export default function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="space-y-3">
      {faqs.map(({ question, answer }) => (
        <FaqItem key={question} question={question}>
          <p className="max-w-3xl">{answer}</p>
        </FaqItem>
      ))}
    </div>
  );
}
