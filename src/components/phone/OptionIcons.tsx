import { Database, Unlock } from 'lucide-react';
import { ReactNode } from 'react';
import { UNLOCKED } from '../../seo/prices';

/*
 * Small line icons for the storage, network and condition buttons on the phone page.
 * They follow the same 24 x 24 grid and rounded strokes as the lucide icons used across the site.
 */

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[1.375rem] w-[1.375rem]"
    >
      {children}
    </svg>
  );
}

/** A SIM card, for a phone tied to one network. */
function SimCard() {
  return (
    <Icon>
      <path d="M14.2 2.5a2 2 0 0 1 1.4.6l3.3 3.3a2 2 0 0 1 .6 1.4V19.5a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2Z" />
      <rect x={8} y={11} width={8} height={7} rx={1.2} />
      <path d="M12 11v7M8 14.5h8" />
    </Icon>
  );
}

/** The outline of a phone, with a mark on its screen that shows its condition. */
function Phone({ children }: { children?: ReactNode }) {
  return (
    <Icon>
      <rect x={5.5} y={2} width={13} height={20} rx={2.5} />
      <path d="M10.5 19h3" />
      {children}
    </Icon>
  );
}

const CONDITION_ICONS: Record<string, ReactNode> = {
  // Like new: a sparkle
  New: (
    <Phone>
      <path d="M12 6.5c.45 2.2 1.3 3.05 3.5 3.5-2.2.45-3.05 1.3-3.5 3.5-.45-2.2-1.3-3.05-3.5-3.5 2.2-.45 3.05-1.3 3.5-3.5Z" />
    </Phone>
  ),
  // Fully working: a tick
  Good: (
    <Phone>
      <path d="m9 10.5 2.2 2.2L15.5 8" />
    </Phone>
  ),
  // Worn: scratches
  Poor: (
    <Phone>
      <path d="M8.5 7.5 12 5.5M9 12.5l6-3.5M9.5 16l3-1.75" />
    </Phone>
  ),
  // Broken: a cracked screen
  Broken: (
    <Phone>
      <path d="M13.5 2 11 7.5l3.5 2.5-3.5 4.5 2 2.5M14.5 10l4 1.5M11 7.5 5.5 9.5" />
    </Phone>
  ),
};

export const storageIcon = () => <Database aria-hidden="true" className="h-[1.375rem] w-[1.375rem]" strokeWidth={1.75} />;

export const networkIcon = (network: string) =>
  network === UNLOCKED ? <Unlock aria-hidden="true" className="h-[1.375rem] w-[1.375rem]" strokeWidth={1.75} /> : <SimCard />;

export const conditionIcon = (condition: string) => CONDITION_ICONS[condition] ?? <Phone />;
