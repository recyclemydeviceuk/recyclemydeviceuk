import { ReactNode } from 'react';
import { useCurrentPage } from '../../seo/pageData';

/** The page's main heading: the team's own when they wrote one in the panel, else the usual one. */
export default function PageHeading({ children }: { children: ReactNode }) {
  const { data, path, site } = useCurrentPage();
  return <>{data?.managed?.heading || site?.headings[path] || children}</>;
}
