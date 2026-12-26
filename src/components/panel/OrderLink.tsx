import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface OrderLinkProps {
  /** The order's page, for example "/panel/orders/123". */
  to: string;
  number: string;
  className?: string;
  children?: ReactNode;
}

/**
 * Opens an order in a browser tab of its own, so several can be worked on side by side. "opener" lets the new tab share
 * this one's sign-in, which for admins is kept per tab.
 */
export default function OrderLink({ to, number, className = 'panel-link font-mono', children = number }: OrderLinkProps) {
  return (
    <Link to={to} target="_blank" rel="opener" title="Opens in a new tab" aria-label={`Order ${number}, opens in a new tab`} className={className}>
      {children}
    </Link>
  );
}
