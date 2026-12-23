import { useState } from 'react';
import { Mail, MapPin, Clock, HelpCircle, FileText, Package, CheckCircle, AlertCircle, Loader2, ChevronRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import PageExtras from '../components/page/PageExtras';
import PageHeading from '../components/page/PageHeading';
import Footer from '../components/Footer';
import { customerAPI } from '../services/api';
import Seo from '../seo/Seo';
import { ADDRESS_LINES } from '../seo/site';

const quickLinkClass =
  'flex min-h-11 items-center gap-3 rounded-full border border-transparent bg-white px-4 text-sm font-medium text-ink-1000 transition-colors hover:border-brand';

export default function ContactUs() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    orderNumber: '',
    subject: '',
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Reset previous status
    setSubmitStatus({ type: null, message: '' });
    setIsSubmitting(true);

    try {
      // Prepare data for backend
      const contactData = {
        name: formData.fullName,
        email: formData.email,
        orderNumber: formData.orderNumber,
        subject: formData.subject,
        message: formData.message,
      };

      // Submit to backend
      const response: any = await customerAPI.contact.submit(contactData);

      // Show success message
      setSubmitStatus({
        type: 'success',
        message: response.message || 'Your message has been sent successfully! We will get back to you soon.',
      });

      // Clear form
      setFormData({
        fullName: '',
        email: '',
        orderNumber: '',
        subject: '',
        message: '',
      });

      // Scroll to top to show success message
      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (error: any) {
      console.error('Contact form submission error:', error);
      
      setSubmitStatus({
        type: 'error',
        message: error.message || 'Failed to send message. Please try again or contact us directly.',
      });

      // Scroll to top to show error message
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="Contact Us | Recycle My Device"
        description="Questions about selling your phone or an order you’ve already placed? Send the Recycle My Device team a message and we’ll get back to you."
        path="/contact"
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ]}
      />
      <Header />

      <main>
        {/* Intro banner */}
        <section className="site-container pt-6">
          <div className="rounded-4xl bg-brand-100 px-6 py-12 sm:px-12 sm:py-16">
            <nav aria-label="Breadcrumb" className="text-sm text-ink-600">
              <ol className="-my-2 flex flex-wrap items-center gap-1">
                <li>
                  <Link to="/" className="inline-flex min-h-10 items-center transition-colors hover:text-brand-700">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-3.5 w-3.5" />
                </li>
                <li aria-current="page" className="font-medium text-ink-1000">
                  Contact Us
                </li>
              </ol>
            </nav>

            <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">
              <PageHeading>
                Contact <span className="text-ink-800">us</span>
              </PageHeading>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-600 sm:text-lg">
              Have a question about your order or need help? We're here to assist you.
            </p>
          </div>
        </section>

        {/* Success/Error Message */}
        {submitStatus.type && (
          <div className="site-container pt-6">
            <div
              role={submitStatus.type === 'success' ? 'status' : 'alert'}
              className={`flex items-start gap-3 rounded-2xl border p-4 sm:p-5 ${
                submitStatus.type === 'success'
                  ? 'border-brand-100 bg-brand-100 text-brand-700'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {submitStatus.type === 'success' ? (
                <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm font-semibold sm:text-base ${
                    submitStatus.type === 'success' ? 'text-brand-700' : 'text-red-900'
                  }`}
                >
                  {submitStatus.type === 'success' ? 'Success!' : 'Error'}
                </p>
                <p
                  className={`mt-1 text-sm ${
                    submitStatus.type === 'success' ? 'text-ink-800' : 'text-red-700'
                  }`}
                >
                  {submitStatus.message}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <section className="site-container py-12 sm:py-16">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-8">
            {/* Contact info */}
            <div className="grid min-w-0 grid-cols-1 content-start gap-4 md:grid-cols-2 lg:col-span-2 lg:grid-cols-1">
              {/* Email Us */}
              <div className="card-muted flex items-start gap-4 p-5 sm:p-6">
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <Mail className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold tracking-tight text-ink-1000 sm:text-lg">Email Us</h2>
                  <a
                    href="mailto:support@recyclemydevice.co.uk"
                    className="inline-block py-2.5 text-sm font-semibold [overflow-wrap:anywhere] text-ink-1000 underline-offset-4 hover:underline"
                  >
                    support@recyclemydevice.co.uk
                  </a>
                  <p className="text-sm text-ink-600">We reply within 24 hours</p>
                </div>
              </div>

              {/* Address */}
              <div className="card-muted flex items-start gap-4 p-5 sm:p-6">
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <MapPin className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold tracking-tight text-ink-1000 sm:text-lg">Our Address</h2>
                  <address className="mt-2 text-sm not-italic leading-relaxed text-ink-600">
                    {ADDRESS_LINES.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                  <p className="mt-2 text-xs text-ink-500">Please don’t post phones here. Each recycler sends you its own free postage.</p>
                </div>
              </div>

              {/* Business Hours */}
              <div className="card-muted flex items-start gap-4 p-5 sm:p-6">
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <Clock className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold tracking-tight text-ink-1000 sm:text-lg">Business Hours</h2>
                  <div className="mt-2 space-y-1 text-sm text-ink-600">
                    <p>Mon-Fri: 9am-6pm</p>
                    <p>Sat: 10am-4pm</p>
                  </div>
                </div>
              </div>

              {/* Quick Help */}
              <div className="card-muted p-5 sm:p-6">
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                    <HelpCircle className="h-5 w-5" />
                  </span>
                  <h2 className="text-base font-bold tracking-tight text-ink-1000 sm:text-lg">Quick Help</h2>
                </div>
                <ul className="mt-4 space-y-2">
                  <li>
                    <Link to="/faqs" className={quickLinkClass}>
                      <HelpCircle className="h-4 w-4 flex-shrink-0 text-ink-600" />
                      <span className="flex-1">Frequently Asked Questions</span>
                      <ChevronRight className="h-4 w-4 flex-shrink-0 text-ink-400" />
                    </Link>
                  </li>
                  <li>
                    <Link to="/how-it-works" className={quickLinkClass}>
                      <FileText className="h-4 w-4 flex-shrink-0 text-ink-600" />
                      <span className="flex-1">How It Works</span>
                      <ChevronRight className="h-4 w-4 flex-shrink-0 text-ink-400" />
                    </Link>
                  </li>
                  <li>
                    <a
                      href="https://www.royalmail.com/track-your-item"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={quickLinkClass}
                    >
                      <Package className="h-4 w-4 flex-shrink-0 text-ink-600" />
                      <span className="flex-1">Track Your Order</span>
                      <ArrowUpRight className="h-4 w-4 flex-shrink-0 text-ink-400" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-3">
              <div className="card p-6 sm:p-8 lg:p-10">
                <h2 className="text-2xl font-bold tracking-tight text-ink-1000">Send us a message</h2>
                <p className="mt-2 text-sm text-ink-600">
                  Fields marked <span className="text-red-500">*</span> are required.
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  {/* Full Name and Email */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="fullName" className="field-label">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="John Smith"
                        required
                        className="field text-base sm:text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="field-label">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="john@example.com"
                        required
                        className="field text-base sm:text-sm"
                      />
                    </div>
                  </div>

                  {/* Order Number and Subject */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="orderNumber" className="field-label">
                        Order Number (Optional)
                      </label>
                      <input
                        type="text"
                        id="orderNumber"
                        name="orderNumber"
                        value={formData.orderNumber}
                        onChange={handleChange}
                        placeholder="RM1001"
                        className="field text-base sm:text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="subject" className="field-label">
                        Subject <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder="How can we help?"
                        required
                        className="field text-base sm:text-sm"
                      />
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label htmlFor="message" className="field-label">
                      Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Please describe your enquiry in detail..."
                      required
                      rows={6}
                      className="field resize-none text-base sm:text-sm"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-accent w-full py-3.5 sm:w-auto sm:min-w-[200px]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <span>Send Message</span>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
        <PageExtras />
      </main>

      <Footer />
    </div>
  );
}
