import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CartProvider } from './contexts/CartContext';
import { publicPageAt } from './pages/publicPages';
import { PageDataProvider, readBuiltPageData } from './seo/pageData';
import App from './App.tsx';
import './index.css';

// After a new version goes live, an open tab may ask for a file that no longer exists. Reload once to catch up.
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('reloadedForUpdate') || 0);
  if (Date.now() - last < 60_000) return;
  event.preventDefault();
  sessionStorage.setItem('reloadedForUpdate', String(Date.now()));
  window.location.reload();
});

const container = document.getElementById('root')!;
const path = window.location.pathname.replace(/\/+$/, '') || '/';

// The build writes each public page's HTML in advance. Take it over as it is, unless the address asks for
// something different from what was built (a search, for example).
const isBuiltPage = container.dataset.path === path && !window.location.search;

const app = (
  <StrictMode>
    <PageDataProvider value={readBuiltPageData()}>
      <BrowserRouter>
        <CartProvider startEmpty={isBuiltPage}>
          <App />
        </CartProvider>
      </BrowserRouter>
    </PageDataProvider>
  </StrictMode>
);

if (isBuiltPage) {
  // The page is already on screen. Its code has to be here before React can take it over as it is.
  const start = () => hydrateRoot(container, app);
  (publicPageAt(path)?.ready() ?? Promise.resolve()).then(start, start);
} else {
  createRoot(container).render(app);
}

// Pointing at a link or touching it fetches the code for its page, so the page opens straight away
const prepare = (event: Event) => {
  const link = (event.target as Element).closest?.('a');
  if (link?.origin === window.location.origin) publicPageAt(link.pathname)?.ready().catch(() => undefined);
};
document.addEventListener('pointerover', prepare, { passive: true });
document.addEventListener('touchstart', prepare, { passive: true });
