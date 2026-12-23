// The order statuses the code itself relies on. The full list, with its wording, comes from the server and is managed
// under Utilities. A status keeps its name for good, only its label can change.

export const COMPLETED = 'completed';
/** Shown as Device Revalued. The recycler gets here by sending the customer a new price. */
export const REVALUED = 'counter_offer_pending';
/** Asks the customer for something, so it needs a message saying what. */
export const ACTION_REQUIRED = 'customer_action_required';

/** These need something for each order, so they can't be set for many orders at once. */
export const ONE_AT_A_TIME = [REVALUED, ACTION_REQUIRED];

/** Nothing more happens to these orders. */
export const CLOSED = [COMPLETED, 'cancelled', 'returned', 'test'];

export interface StatusOption {
  _id: string;
  name: string;
  label?: string;
  description?: string;
  /** False when the customer isn't emailed about it. */
  emailCustomer?: boolean;
}

export const emailsCustomer = (statuses: StatusOption[] | null, name: string) =>
  statuses?.find((status) => status.name === name)?.emailCustomer !== false;
