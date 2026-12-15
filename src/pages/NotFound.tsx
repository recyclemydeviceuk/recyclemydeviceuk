import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import Seo from '../seo/Seo';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white">
      <Seo title="Page Not Found | Recycle My Device" description="This page does not exist." path="/404" noindex />
      <Header />
      <main className="site-container py-20 text-center sm:py-28">
        <h1 className="text-3xl font-bold tracking-tight text-ink-1000 sm:text-5xl">We can’t find that page</h1>
        <p className="mx-auto mt-4 max-w-md text-ink-600 sm:text-lg">
          It may have moved, or the address might have a typo in it.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/sell-your-phone" className="btn-accent">
            Find my phone
          </Link>
          <Link to="/" className="btn-outline">
            Go to the homepage
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
