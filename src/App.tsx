import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import SellYourPhone from './pages/SellYourPhone';
import HowItWorks from './pages/HowItWorks';
import ContactUs from './pages/ContactUs';
import FAQs from './pages/FAQs';
import TrackOrder from './pages/TrackOrder';
import BecomeASeller from './pages/BecomeASeller';
import SellPage, { OldPhoneAddress } from './pages/SellPage';
import PlacePage from './pages/PlacePage';
import GuidePage, { GuidesIndex } from './pages/Guides';
import NotFound from './pages/NotFound';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsAndConditions from './pages/TermsAndConditions';
import Blog from './pages/Blog';
import BlogDetail from './pages/BlogDetail';
import LandingPage from './pages/LandingPage';
import ScrollToTop from './components/ScrollToTop';
import { CurrentPageProvider } from './seo/pageData';

// Not needed by shoppers reading the public pages, so these load when opened
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation'));
const ReviewRecycler = lazy(() => import('./pages/ReviewRecycler'));
const AdminArea = lazy(() => import('./components/panel/AdminArea'));
const RecyclerArea = lazy(() => import('./components/panel/RecyclerArea'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminOTP = lazy(() => import('./pages/AdminOTP'));
const Devices = lazy(() => import('./pages/admin/Devices'));
const DeviceEditor = lazy(() => import('./pages/admin/DeviceEditor'));
const AdminAccounts = lazy(() => import('./pages/admin/AdminAccounts'));
const AdminInvoice = lazy(() => import('./pages/admin/AdminInvoice'));
const Orders = lazy(() => import('./pages/admin/Orders'));
const OrderDetails = lazy(() => import('./pages/admin/OrderDetails'));
const UtilitiesManagement = lazy(() => import('./pages/admin/UtilitiesManagement'));
const RecyclerManagement = lazy(() => import('./pages/admin/RecyclerManagement'));
const RecyclerDetails = lazy(() => import('./pages/admin/RecyclerDetails'));
const RecyclerMetrics = lazy(() => import('./pages/admin/RecyclerMetrics'));
const CustomerManagement = lazy(() => import('./pages/admin/CustomerManagement'));
const CustomerDetails = lazy(() => import('./pages/admin/CustomerDetails'));
const ContentManagement = lazy(() => import('./pages/admin/ContentManagement'));
const ContactSubmissions = lazy(() => import('./pages/admin/ContactSubmissions'));
const NewsletterSubscriptions = lazy(() => import('./pages/admin/NewsletterSubscriptions'));
const RecyclerLogin = lazy(() => import('./pages/recycler/RecyclerLogin'));
const RecyclerOTP = lazy(() => import('./pages/recycler/RecyclerOTP'));
const RecyclerVerifyEmail = lazy(() => import('./pages/recycler/RecyclerVerifyEmail'));
const RecyclerDashboard = lazy(() => import('./pages/recycler/RecyclerDashboard'));
const RecyclerOrders = lazy(() => import('./pages/recycler/RecyclerOrders'));
const RecyclerAccounts = lazy(() => import('./pages/recycler/RecyclerAccounts'));
const RecyclerInvoice = lazy(() => import('./pages/recycler/RecyclerInvoice'));
const RecyclerTermsPage = lazy(() => import('./pages/recycler/RecyclerTerms'));
const RecyclerProfile = lazy(() => import('./pages/recycler/RecyclerProfile'));
const RecyclerSupport = lazy(() => import('./pages/recycler/RecyclerSupport'));
const RecyclerDevicesAccepted = lazy(() => import('./pages/recycler/RecyclerDevicesAccepted'));
const RecyclerReviews = lazy(() => import('./pages/recycler/RecyclerReviews'));
const AdminReviews = lazy(() => import('./pages/admin/AdminReviews'));
const BlogEditor = lazy(() => import('./pages/admin/BlogEditor'));
const SeoPages = lazy(() => import('./pages/admin/SeoPages'));
const PageEditor = lazy(() => import('./pages/admin/PageEditor'));
const CounterOffer = lazy(() => import('./pages/CounterOffer'));

function App() {
  return (
    <CurrentPageProvider>
      <ScrollToTop />
      <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sell-your-phone" element={<SellYourPhone />} />
        <Route path="/sell/:slug" element={<SellPage />} />
        <Route path="/sell-my-phone" element={<PlacePage />} />
        <Route path="/sell-my-phone/:slug" element={<PlacePage />} />
        <Route path="/guides" element={<GuidesIndex />} />
        <Route path="/guides/:slug" element={<GuidePage />} />
        <Route path="/phone/:id" element={<OldPhoneAddress />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmation" element={<OrderConfirmation />} />
        <Route path="/review" element={<ReviewRecycler />} />
        <Route path="/review-recycler" element={<ReviewRecycler />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/faqs" element={<FAQs />} />
        <Route path="/track-order" element={<TrackOrder />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogDetail />} />
        <Route path="/become-a-seller" element={<BecomeASeller />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        <Route path="/counter-offer/:token" element={<CounterOffer />} />
        
        {/* Recycler Routes */}
        <Route path="/recycler/login" element={<RecyclerLogin />} />
        <Route path="/recycler/verify-otp" element={<RecyclerOTP />} />
        <Route path="/recycler/verify-email" element={<RecyclerVerifyEmail />} />
        <Route element={<RecyclerArea />}>
          <Route path="/recycler/dashboard" element={<RecyclerDashboard />} />
          <Route path="/recycler/orders" element={<RecyclerOrders />} />
          <Route path="/recycler/accounts" element={<RecyclerAccounts />} />
          <Route path="/recycler/accounts/invoices/:id" element={<RecyclerInvoice />} />
          <Route path="/recycler/terms" element={<RecyclerTermsPage />} />
          <Route path="/recycler/devices-accepted" element={<RecyclerDevicesAccepted />} />
          <Route path="/recycler/reviews" element={<RecyclerReviews />} />
          <Route path="/recycler/profile" element={<RecyclerProfile />} />
          <Route path="/recycler/support" element={<RecyclerSupport />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/panel/login" element={<AdminLogin />} />
        <Route path="/panel/verify-otp" element={<AdminOTP />} />
        <Route element={<AdminArea />}>
          <Route path="/panel" element={<AdminPanel />} />
          <Route path="/panel/orders" element={<Orders />} />
          <Route path="/panel/orders/:id" element={<OrderDetails />} />
          <Route path="/panel/accounts" element={<AdminAccounts />} />
          <Route path="/panel/accounts/invoices/:id" element={<AdminInvoice />} />
          <Route path="/panel/devices" element={<Devices />} />
          <Route path="/panel/devices/add" element={<DeviceEditor />} />
          <Route path="/panel/devices/edit/:id" element={<DeviceEditor />} />
          <Route path="/panel/recyclers" element={<RecyclerManagement />} />
          <Route path="/panel/recyclers/:id" element={<RecyclerDetails />} />
          <Route path="/panel/recycler-metrics" element={<RecyclerMetrics />} />
          <Route path="/panel/customers" element={<CustomerManagement />} />
          <Route path="/panel/customers/:id" element={<CustomerDetails />} />
          <Route path="/panel/reviews" element={<AdminReviews />} />
          <Route path="/panel/content" element={<ContentManagement />} />
          <Route path="/panel/blog/add" element={<BlogEditor />} />
          <Route path="/panel/blog/edit/:id" element={<BlogEditor />} />
          <Route path="/panel/seo" element={<SeoPages />} />
          <Route path="/panel/seo/pages/add" element={<PageEditor />} />
          <Route path="/panel/seo/pages/:id" element={<PageEditor />} />
          <Route path="/panel/seo/website" element={<PageEditor />} />
          <Route path="/panel/contact-submissions" element={<ContactSubmissions />} />
          <Route path="/panel/newsletter-subscriptions" element={<NewsletterSubscriptions />} />
          <Route path="/panel/utilities" element={<UtilitiesManagement />} />
        </Route>

        {/* Pages made in the panel */}
        <Route path="/:slug" element={<LandingPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </CurrentPageProvider>
  );
}

export default App;
