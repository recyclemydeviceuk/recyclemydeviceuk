import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import SellYourPhone from './pages/SellYourPhone';
import HowItWorks from './pages/HowItWorks';
import ContactUs from './pages/ContactUs';
import FAQs from './pages/FAQs';
import BecomeASeller from './pages/BecomeASeller';
import SellPage, { OldPhoneAddress } from './pages/SellPage';
import PlacePage from './pages/PlacePage';
import GuidePage, { GuidesIndex } from './pages/Guides';
import NotFound from './pages/NotFound';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsAndConditions from './pages/TermsAndConditions';
import Blog from './pages/Blog';
import BlogDetail from './pages/BlogDetail';
import ProtectedRoute from './components/ProtectedRoute';
import ProtectedRecyclerRoute from './components/ProtectedRecyclerRoute';
import ScrollToTop from './components/ScrollToTop';
import { RecyclerProvider } from './contexts/RecyclerContext';

// Not needed by shoppers reading the public pages, so these load when opened
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation'));
const ReviewRecycler = lazy(() => import('./pages/ReviewRecycler'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminOTP = lazy(() => import('./pages/AdminOTP'));
const Devices = lazy(() => import('./pages/admin/Devices'));
const AddDevice = lazy(() => import('./pages/admin/AddDevice'));
const EditDevice = lazy(() => import('./pages/admin/EditDevice'));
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
const RecyclerProfile = lazy(() => import('./pages/recycler/RecyclerProfile'));
const RecyclerSupport = lazy(() => import('./pages/recycler/RecyclerSupport'));
const RecyclerDevicesAccepted = lazy(() => import('./pages/recycler/RecyclerDevicesAccepted'));
const RecyclerReviews = lazy(() => import('./pages/recycler/RecyclerReviews'));
const AdminReviews = lazy(() => import('./pages/admin/AdminReviews'));
const AddBlogPost = lazy(() => import('./pages/admin/AddBlogPost'));
const EditBlogPost = lazy(() => import('./pages/admin/EditBlogPost'));
const CounterOffer = lazy(() => import('./pages/CounterOffer'));

function App() {
  return (
    <>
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
        <Route 
          path="/recycler/dashboard" 
          element={
            <ProtectedRecyclerRoute>
              <RecyclerProvider>
                <RecyclerDashboard />
              </RecyclerProvider>
            </ProtectedRecyclerRoute>
          } 
        />
        <Route 
          path="/recycler/devices-accepted" 
          element={
            <ProtectedRecyclerRoute>
              <RecyclerProvider>
                <RecyclerDevicesAccepted />
              </RecyclerProvider>
            </ProtectedRecyclerRoute>
          } 
        />
        <Route 
          path="/recycler/orders" 
          element={
            <ProtectedRecyclerRoute>
              <RecyclerProvider>
                <RecyclerOrders />
              </RecyclerProvider>
            </ProtectedRecyclerRoute>
          } 
        />
        <Route 
          path="/recycler/profile" 
          element={
            <ProtectedRecyclerRoute>
              <RecyclerProvider>
                <RecyclerProfile />
              </RecyclerProvider>
            </ProtectedRecyclerRoute>
          } 
        />
        <Route 
          path="/recycler/support" 
          element={
            <ProtectedRecyclerRoute>
              <RecyclerProvider>
                <RecyclerSupport />
              </RecyclerProvider>
            </ProtectedRecyclerRoute>
          } 
        />
        <Route 
          path="/recycler/reviews" 
          element={
            <ProtectedRecyclerRoute>
              <RecyclerProvider>
                <RecyclerReviews />
              </RecyclerProvider>
            </ProtectedRecyclerRoute>
          } 
        />
        
        {/* Admin Routes */}
        <Route path="/panel/login" element={<AdminLogin />} />
        <Route path="/panel/verify-otp" element={<AdminOTP />} />
        <Route 
          path="/panel" 
          element={
            <ProtectedRoute>
              <AdminPanel />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/devices" 
          element={
            <ProtectedRoute>
              <Devices />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/devices/add" 
          element={
            <ProtectedRoute>
              <AddDevice />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/devices/edit/:id" 
          element={
            <ProtectedRoute>
              <EditDevice />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/orders" 
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/orders/:id" 
          element={
            <ProtectedRoute>
              <OrderDetails />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/utilities" 
          element={
            <ProtectedRoute>
              <UtilitiesManagement />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/recyclers" 
          element={
            <ProtectedRoute>
              <RecyclerManagement />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/recyclers/:id" 
          element={
            <ProtectedRoute>
              <RecyclerDetails />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/recycler-metrics" 
          element={
            <ProtectedRoute>
              <RecyclerMetrics />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/customers" 
          element={
            <ProtectedRoute>
              <CustomerManagement />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/customers/:id" 
          element={
            <ProtectedRoute>
              <CustomerDetails />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/content" 
          element={
            <ProtectedRoute>
              <ContentManagement />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/contact-submissions" 
          element={
            <ProtectedRoute>
              <ContactSubmissions />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/newsletter-subscriptions" 
          element={
            <ProtectedRoute>
              <NewsletterSubscriptions />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/reviews" 
          element={
            <ProtectedRoute>
              <AdminReviews />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/blog/add" 
          element={
            <ProtectedRoute>
              <AddBlogPost />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/panel/blog/edit/:id" 
          element={
            <ProtectedRoute>
              <EditBlogPost />
            </ProtectedRoute>
          } 
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </>
  );
}

export default App;
