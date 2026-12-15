import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Crumb } from '../seo/Seo';

/** Trail from Home to this page. The last item is the page itself. */
export default function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-ink-600">
      <ol className="-my-2 flex flex-wrap items-center gap-1">
        {crumbs.map((crumb, index) =>
          index === crumbs.length - 1 ? (
            <li key={crumb.path} aria-current="page" className="font-medium text-ink-1000">
              {crumb.name}
            </li>
          ) : (
            <li key={crumb.path} className="flex items-center gap-1">
              <Link to={crumb.path} className="inline-flex min-h-10 items-center transition-colors hover:text-brand-700">
                {crumb.name}
              </Link>
              <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}
