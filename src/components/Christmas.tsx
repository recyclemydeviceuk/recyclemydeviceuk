import { Gift } from 'lucide-react';

/*
 * The Christmas touch on the home page. It is always in the page but only shows while <html> has the "festive" class,
 * which the small script in index.html adds until 5 January. After that these can be deleted.
 */

/** Left %, top % and size. They sit in the gaps, away from the words. */
const FLAKES = [
  [1.5, 20, 16], [12, 3, 12], [27, 9, 14], [44, 4, 16], [52, 14, 20], [57, 4, 12], [50, 36, 12], [73, 6, 14], [98, 26, 18], [42, 74, 14], [62, 77, 16], [80, 76, 14], [97, 66, 12], [20, 78, 16],
];

/** A few snowflakes behind the top of the page. A small screen has no gaps for them. */
export function Snowflakes() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden text-brand-300 lg:festive:block">
      {FLAKES.map(([left, top, size]) => (
        <svg
          key={`${left}-${top}`}
          viewBox="-12 -12 24 24"
          width={size}
          height={size}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="absolute"
          style={{ left: `${left}%`, top: `${top}%` }}
        >
          {[0, 60, 120].map((angle) => (
            <path key={angle} transform={`rotate(${angle})`} d="M0-11V11M-3.5-8.5 0-5l3.5-3.5M-3.5 8.5 0 5l3.5 3.5" />
          ))}
        </svg>
      ))}
    </div>
  );
}

export function ChristmasTag() {
  return (
    <p className="mb-4 hidden items-center gap-2 rounded-full bg-brand-100 px-3.5 py-2 text-[13px] font-semibold sm:px-4 sm:text-sm text-brand-700 festive:inline-flex">
      <Gift aria-hidden="true" className="h-4 w-4" />
      New phone for Christmas? Sell the old one.
    </p>
  );
}

const TREES = [
  [70, 62, 1.25], [128, 58, 0.85], [300, 47, 1.05], [520, 56, 0.8], [572, 60, 1.2], [870, 78, 1], [925, 80, 0.75], [1130, 73, 1.3], [1190, 68, 0.9], [1385, 50, 1.1],
];

/** A snowy hill with trees, a house and a wrapped phone, along the bottom of the first section. */
export function SnowyHill() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 130"
      preserveAspectRatio="xMidYMax slice"
      className="relative hidden h-24 w-full text-brand festive:block sm:h-32"
    >
      <path fill="currentColor" d="M0 66C150 52 260 42 400 50s250 22 390 28 320 10 420-8 160-24 230-22v82H0Z" />
      {TREES.map(([x, y, scale]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
          <path fill="currentColor" d="M0-50-13-30h6l-12 17h7L-25 4h50L12-13h7L7-30h6Z" />
          <path fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" d="M-6-29Q0-25 6-30M-11-12Q0-6 11-13" />
        </g>
      ))}
      <g transform="translate(400 52)">
        <path fill="currentColor" d="M-26 2v-24h-7L0-48l11 8.5V-46h9v13.5L33-22h-7V2Z" />
        <path fill="#fff" d="M-16-17h11v10h-11ZM5-17h11V2H5Z" />
      </g>
      <g transform="translate(722 74) rotate(-8)">
        <rect x="-17" y="-58" width="34" height="62" rx="6" fill="currentColor" />
        <path fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" d="M0-40V2M-15-40h30M0-40c-12-13-17-1 0 0 17-1 12-13 0 0Z" />
      </g>
      <g fill="#fff">
        {[40, 190, 260, 345, 460, 640, 790, 1010, 1060, 1260, 1320].map((x, index) => (
          <circle key={x} cx={x} cy={92 + (index % 3) * 11} r={index % 2 ? 2 : 3} />
        ))}
      </g>
    </svg>
  );
}
