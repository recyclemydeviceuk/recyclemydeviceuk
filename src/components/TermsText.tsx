import { Fragment, ReactNode } from 'react';

const BULLET = /^[-•*]\s+/;

/**
 * Text a recycler wrote: a blank line starts a new paragraph, and lines starting with "-" or "•" become a list.
 * It is shown as plain text, never as HTML.
 */
export default function TermsText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  text
    .trim()
    .split(/\n\s*\n/)
    .forEach((block, blockIndex) => {
      // Runs of plain lines become a paragraph, runs of bullet lines a list
      const runs: { list: boolean; lines: string[] }[] = [];
      block
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .forEach((line) => {
          const list = BULLET.test(line);
          const last = runs[runs.length - 1];
          if (last && last.list === list) last.lines.push(line);
          else runs.push({ list, lines: [line] });
        });
      runs.forEach(({ list, lines }, runIndex) => {
        const key = `${blockIndex}-${runIndex}`;
        parts.push(
          list ? (
            <ul key={key} className="list-disc space-y-1 pl-5">
              {lines.map((line, item) => (
                <li key={item}>{line.replace(BULLET, '')}</li>
              ))}
            </ul>
          ) : (
            <p key={key}>
              {lines.map((line, item) => (
                <Fragment key={item}>
                  {item > 0 && <br />}
                  {line}
                </Fragment>
              ))}
            </p>
          ),
        );
      });
    });
  return <>{parts}</>;
}
