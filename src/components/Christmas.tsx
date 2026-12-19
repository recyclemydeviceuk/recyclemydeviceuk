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

/* ------------------------------------------------------------------ */
/* The snowy hill                                                      */
/* ------------------------------------------------------------------ */

/** The main picture is 1440 wide. More hills and trees run 720 past each side, so wide screens never crop the top. */
const WIDTH = 1440;
const HEIGHT = 200;
const SIDE = 720;

/** A rolling hill line: its height at x, made from two gentle waves. */
type Hill = [base: number, wave1: number, length1: number, shift1: number, wave2: number, length2: number];

const BACK: Hill = [104, 9, 1.4, 0.6, 4, 3.1];
const MIDDLE: Hill = [138, 8, 1.1, 2.2, 4, 2.6];
const FRONT: Hill = [168, 7, 0.9, 4, 3, 2.2];

function heightAt([base, wave1, length1, shift1, wave2, length2]: Hill, x: number) {
  const turn = (x / WIDTH) * Math.PI * 2;
  return base + wave1 * Math.sin(turn * length1 + shift1) + wave2 * Math.sin(turn * length2);
}

function hillPath(hill: Hill) {
  const points = [];
  for (let x = -SIDE - 80; x <= WIDTH + SIDE + 80; x += 16) points.push(`${x} ${heightAt(hill, x).toFixed(1)}`);
  return `M${points.join('L')}V${HEIGHT}H${-SIDE - 80}Z`;
}

/** Three tiers, widest first, as [top, bottom, half width]. 100 units tall at scale 1. */
const TIERS = [
  [-62, -12, 38],
  [-84, -40, 28],
  [-102, -66, 18],
] as const;

interface TreeProps {
  x: number;
  hill: Hill;
  size: number;
  /** Fill classes for the lit and the shaded half, the trunk and the frosted tip (none on the faint back trees). */
  light: string;
  dark: string;
  trunk: string;
  tip?: string;
}

/** A fir tree, lit from the left, with snow on its tip. */
function Tree({ x, hill, size, light, dark, trunk, tip }: TreeProps) {
  return (
    <g transform={`translate(${x} ${(heightAt(hill, x) + 3).toFixed(1)}) scale(${size})`}>
      <rect x={-4} y={-16} width={8} height={16} rx={2} className={trunk} />
      {TIERS.map(([top, bottom, half], index) => (
        <g key={top}>
          <path d={`M0 ${top}L${-half} ${bottom}Q${-half / 2} ${bottom + 5} 0 ${bottom + 6}Z`} className={light} />
          <path d={`M0 ${top}L${half} ${bottom}Q${half / 2} ${bottom + 5} 0 ${bottom + 6}Z`} className={dark} />
          {/* Snow resting on the lower branches */}
          {index < 2 && (
            <path
              d={`M${-half} ${bottom}Q${-half * 0.55} ${bottom + 4.5} ${-half * 0.12} ${bottom + 5.8}L${-half * 0.12} ${bottom + 2.6}Q${-half * 0.55} ${bottom + 1.2} ${-half + 4} ${bottom - 2.5}Z`}
              fill="#fff"
            />
          )}
        </g>
      ))}
      {tip && <path d="M0-102-8.5-85q2.1 3.2 4.2 1.2 2.1 3.2 4.3.4 2.1 3.2 4.2-.4 2.1 3.2 4.3-1.2Z" className={tip} />}
    </g>
  );
}

/** Mirrors a list into the strips past each side, so the extra landscape isn't a copy of the middle. */
function withSides<T extends readonly [number, ...number[]]>(list: readonly T[]) {
  const mirrored = list.map(([x, ...rest]) => [x < WIDTH / 2 ? -x - 40 : 2 * WIDTH - x + 40, ...rest] as unknown as T);
  return [...mirrored, ...list];
}

/** [x, size] for each layer. The middle is kept clear for the house, the snowman and the presents. */
const FAR_TREES = [[30, 0.42], [58, 0.34], [205, 0.4], [232, 0.48], [262, 0.36], [430, 0.38], [458, 0.3], [690, 0.36], [990, 0.44], [1018, 0.34], [1196, 0.4], [1226, 0.5], [1258, 0.36], [1410, 0.44]] as const;
const NEAR_TREES = [[118, 0.66], [158, 0.52], [352, 0.6], [532, 0.56], [566, 0.7], [910, 0.62], [1096, 0.72], [1136, 0.56], [1340, 0.64]] as const;
const FRONT_TREES = [[26, 1.12], [90, 0.86], [290, 1.02], [470, 0.84], [1000, 0.92], [1166, 1.16], [1238, 0.88], [1404, 1.04]] as const;

/** [x, start height, size, seconds to fall, delay] for falling snow, which drops behind the hills. */
const FALLING = [[60, 8, 2.2, 9, 0], [170, 30, 1.6, 11, 3], [250, 4, 2.6, 8, 5], [380, 24, 1.8, 12, 1], [470, 10, 2.4, 10, 6], [600, 2, 1.6, 9, 2], [700, 20, 2.8, 11, 7], [820, 6, 2, 8, 4], [905, 28, 1.6, 12, 0.5], [1010, 12, 2.4, 9, 5.5], [1120, 2, 1.8, 10, 2.5], [1215, 22, 2.6, 11, 6.5], [1320, 8, 2, 9, 1.5], [1400, 26, 1.6, 12, 4.5]] as const;

/** A snowy scene with trees, a house, a snowman and presents, along the bottom of the first section. */
export function SnowyHill() {
  const ground = (x: number) => heightAt(FRONT, x).toFixed(1);
  return (
    <svg
      aria-hidden="true"
      viewBox={`${-SIDE} 0 ${WIDTH + 2 * SIDE} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      className="relative hidden h-32 w-full festive:block sm:h-40 lg:h-48"
    >
      <g className="fill-brand-300">
        {withSides(FALLING).map(([x, y, size, seconds, delay]) => (
          <circle key={x} cx={x} cy={y} r={size} className="snow-fall" style={{ animationDuration: `${seconds}s`, animationDelay: `-${delay}s` }} />
        ))}
      </g>

      <path d={hillPath(BACK)} className="fill-brand-100" />
      {withSides(FAR_TREES).map(([x, size]) => (
        <Tree key={x} x={x} hill={BACK} size={size} light="fill-brand-200" dark="fill-brand-300" trunk="fill-brand-300" />
      ))}

      <path d={hillPath(MIDDLE)} className="fill-brand-200" />
      {withSides(NEAR_TREES).map(([x, size]) => (
        <Tree key={x} x={x} hill={MIDDLE} size={size} light="fill-brand-400" dark="fill-brand-600" trunk="fill-brand-700" tip="fill-brand-200" />
      ))}

      <path d={hillPath(FRONT)} className="fill-brand" />

      {/* The house */}
      <g transform={`translate(640 ${ground(640)})`}>
        <rect x={14} y={-66} width={9} height={20} className="fill-brand-800" />
        <rect x={12} y={-69} width={13} height={5} rx={2.5} fill="#fff" />
        <rect x={-30} y={-40} width={60} height={42} className="fill-brand-600" />
        <path d="M-30-40h30v42h-30Z" className="fill-brand-400" />
        <path d="M-38-37 0-70 38-37Z" className="fill-brand-800" />
        <path d="M-41-36 0-72 41-36 36-33 0-64-36-33Z" fill="#fff" />
        <path d="M-6 2v-17a6 6 0 0 1 12 0V2Z" className="fill-brand-800" />
        {[-24, 12].map((left) => (
          <g key={left}>
            <rect x={left} y={-30} width={12} height={12} rx={2} fill="#fff" />
            <path d={`M${left + 6}-30v12M${left}-24h12`} strokeWidth={1.5} className="stroke-brand-400" />
          </g>
        ))}
        <path d="M-34 2q6-5 12-1 5-3 10 0h24q5-3 10 0 6-4 12 1Z" fill="#fff" />
      </g>

      {/* A present and a wrapped phone */}
      <g transform={`translate(742 ${ground(742)})`}>
        <rect x={-13} y={-22} width={26} height={22} rx={2} fill="#fff" />
        <rect x={-15} y={-27} width={30} height={7} rx={2} fill="#fff" />
        <path d="M-2.5-27h5V0h-5Z" className="fill-brand-700" />
        <path d="M0-27c-4-10-14-6-7-1 3 2 7 1 7 1Zm0 0c4-10 14-6 7-1-3 2-7 1-7 1Z" className="fill-brand-700" />
      </g>
      <g transform={`translate(770 ${ground(770)}) rotate(9)`}>
        <rect x={-9} y={-34} width={18} height={34} rx={4} className="fill-brand-800" />
        <path d="M-9-19H9M0-34V0" strokeWidth={2.5} stroke="#fff" />
        <path d="M0-19c-3-7-10-4-5-1 2 1 5 1 5 1Zm0 0c3-7 10-4 5-1-2 1-5 1-5 1Z" fill="#fff" />
      </g>

      {/* The snowman */}
      <g transform={`translate(840 ${ground(840)})`}>
        <path d="M-8-34-22-46M8-34l13-11M-17-42l-4 1M20-41l3 2" strokeWidth={2} strokeLinecap="round" className="stroke-brand-900" />
        <circle cx={0} cy={-13} r={15} fill="#fff" />
        <circle cx={0} cy={-35} r={10.5} fill="#fff" />
        <circle cx={0} cy={-52} r={7.5} fill="#fff" />
        <path d="M-8-45h16v4H-8ZM3-43h4v11H3Z" className="fill-brand-700" />
        <path d="M-6.5-58h13v-3h-3v-9h-7v9h-3Z" className="fill-brand-900" />
        <g className="fill-brand-900">
          <circle cx={-2.6} cy={-53.5} r={1.1} />
          <circle cx={2.6} cy={-53.5} r={1.1} />
          <circle cx={0} cy={-34} r={1.2} />
          <circle cx={0} cy={-28} r={1.2} />
          <circle cx={0} cy={-16} r={1.2} />
        </g>
        <path d="M0-51l5 1.5-5 1Z" className="fill-brand-700" />
      </g>

      {withSides(FRONT_TREES).map(([x, size]) => (
        <Tree key={x} x={x} hill={FRONT} size={size} light="fill-brand-600" dark="fill-brand-700" trunk="fill-brand-900" tip="fill-brand-300" />
      ))}

      <g fill="#fff" opacity={0.85}>
        {[-680, -560, -420, -300, -170, -60, 40, 150, 230, 345, 420, 560, 700, 900, 960, 1060, 1110, 1290, 1350, 1500, 1620, 1760, 1880, 2010, 2120].map((x, index) => (
          <circle key={x} cx={x} cy={HEIGHT - 22 + (index % 3) * 8} r={index % 2 ? 1.8 : 2.6} />
        ))}
      </g>
    </svg>
  );
}
