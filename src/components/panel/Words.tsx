import { MAX_WORDS, wordCount } from '../../data/offer';

/** "12/50 words", red once over the limit. */
export default function Words({ text }: { text: string }) {
  const count = wordCount(text);
  return (
    <span className={`text-xs font-normal tabular-nums ${count > MAX_WORDS ? 'font-semibold text-red-600' : 'text-ink-500'}`}>
      {count}/{MAX_WORDS} words
    </span>
  );
}
