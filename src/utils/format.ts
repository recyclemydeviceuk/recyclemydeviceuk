const LONDON = { timeZone: 'Europe/London' } as const;

export const money = (amount: number | null | undefined) =>
  `£${Number(amount || 0).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** "17 Dec 2026", or an empty string when there is no date. */
export const shortDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', ...LONDON }) : '';

/** "17 Dec 2026, 14:05" */
export const dateTime = (value?: string | null) =>
  value
    ? new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', ...LONDON })
    : '';

/** "2026-12" becomes "December 2026" */
export const monthName = (month: string) =>
  new Date(`${month}-15T12:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', ...LONDON });

/** "like new" becomes "Like New". Orders store conditions in lower case. */
export const titleCase = (text?: string) => (text || '').replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());

export const errorText = (error: unknown, fallback = 'Something went wrong. Please try again.') =>
  (error as { message?: string })?.message || fallback;
