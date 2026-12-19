import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Starts each new page at the top, or at the section named after # in the address (for example /#reviews). */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const id = decodeURIComponent(hash.slice(1));
    if (!id) {
      window.scrollTo(0, 0);
      return;
    }
    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView();
      return;
    }
    // The page may still be loading
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 400);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return null;
}
