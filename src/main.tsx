import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CartProvider } from './contexts/CartContext';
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
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
