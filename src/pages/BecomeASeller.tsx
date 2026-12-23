import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, TrendingUp, Shield, Headphones, CheckCircle, Mail, Loader, ArrowRight, ChevronRight } from 'lucide-react';
import Header from '../components/Header';
import PageExtras from '../components/page/PageExtras';
import PageHeading from '../components/page/PageHeading';
import Footer from '../components/Footer';
import { recyclerApplicationAPI } from '../services/api';
import Seo from '../seo/Seo';

export default function BecomeASeller() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    website: '',
    businessDescription: '',
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await recyclerApplicationAPI.submit({
        name: formData.contactName,
        email: formData.email,
        phone: formData.phone,
        companyName: formData.companyName,
        website: formData.website || undefined,
        businessDescription: formData.businessDescription || undefined,
      }) as any;

      if (response.success && response.data?.requiresEmailVerification) {
        // Next step: confirm the email with the 6-digit code we just sent
        navigate('/recycler/verify-email', {
          state: {
            email: response.data.email || formData.email.trim(),
            verificationEmailSent: response.data.verificationEmailSent,
          },
        });
        return;
      }

      if (response.success) {
        setSubmitted(true);
        setFormData({
          companyName: '',
          contactName: '',
          email: '',
          phone: '',
          website: '',
          businessDescription: '',
        });
      } else {
        setError('Submission failed. Please try again.');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Something went wrong. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const benefits = [
    {
      icon: Users,
      title: 'Access Thousands of Sellers',
      description: 'Tap into our large customer base looking to sell their devices',
    },
    {
      icon: TrendingUp,
      title: 'Grow Your Business',
      description: 'Increase your device acquisition with quality leads',
    },
    {
      icon: Shield,
      title: 'Trusted Platform',
      description: 'Join a reputable marketplace trusted by thousands',
    },
    {
      icon: Headphones,
      title: 'Easy Integration',
      description: 'Simple onboarding process with dedicated support',
    },
  ];

  const steps = [
    {
      number: 1,
      title: 'Apply to Join',
      description: 'Fill out our partner application form with your business details',
    },
    {
      number: 2,
      title: 'Verify Your Email',
      description: 'Enter the 6-digit code we email you to confirm your address',
    },
    {
      number: 3,
      title: 'Get Approved',
      description: 'Our team reviews your application within 2 business days',
    },
    {
      number: 4,
      title: 'Start Receiving Orders',
      description: 'Once live, customers can choose your offers and send devices',
    },
  ];

  const requirements = [
    'Registered UK business with valid company registration',
    'Minimum 6 months experience in device recycling/refurbishment',
    'Ability to process payments within 3 business days',
    'Professional customer service standards',
    'Secure data wiping certification (ADISA preferred)',
    'Competitive pricing for all device conditions',
  ];

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="Become a Partner Recycler | Recycle My Device"
        description="Buy phones in the UK? Apply to list your prices on Recycle My Device and receive orders from customers who are ready to sell."
        path="/become-a-seller"
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Become a Seller', path: '/become-a-seller' },
        ]}
      />
      <Header />

      <main>
        {/* Intro */}
        <section className="site-container pt-6">
          <div className="rounded-4xl bg-brand-100 px-6 py-12 sm:px-12 sm:py-16">
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
              <div>
                <nav aria-label="Breadcrumb" className="text-sm text-ink-600">
                  <ol className="flex flex-wrap items-center gap-1">
                    <li>
                      <Link to="/" className="inline-flex min-h-10 items-center transition-colors hover:text-brand-700">
                        Home
                      </Link>
                    </li>
                    <li aria-hidden="true">
                      <ChevronRight className="h-3.5 w-3.5" />
                    </li>
                    <li aria-current="page" className="font-medium text-ink-1000">
                      Become a Seller
                    </li>
                  </ol>
                </nav>

                <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">
                  <PageHeading>
                    Partner with <span className="text-ink-800">Recycle My Device</span>
                  </PageHeading>
                </h1>
                <p className="mt-4 max-w-xl text-base text-ink-600 sm:text-lg">
                  Join the UK's leading phone recycling comparison platform and connect with thousands of customers looking to sell their devices.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a href="#apply" className="btn-accent">
                    Apply now
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a href="#how-it-works" className="btn-outline">
                    How it works
                  </a>
                </div>
              </div>

              {/* Why Partner With Us */}
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-800">Why partner with us?</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {benefits.map((benefit, index) => {
                    const Icon = benefit.icon;
                    return (
                      <li key={index} className="flex gap-4 rounded-2xl bg-white p-5 sm:block">
                        <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-brand text-white">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="sm:mt-4">
                          <h3 className="text-base font-bold tracking-tight text-ink-1000">{benefit.title}</h3>
                          <p className="mt-1 text-sm leading-relaxed text-ink-600">{benefit.description}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="site-container scroll-mt-28 py-12 sm:py-16">
          <h2 className="section-title">How it works</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <li key={step.number} className="card flex gap-4 p-5 sm:block sm:p-6">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand text-base font-bold text-white">
                  {step.number}
                </span>
                <div className="sm:mt-5">
                  <h3 className="text-lg font-bold tracking-tight text-ink-1000">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-600 sm:mt-2">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Partner Requirements + Application Form */}
        <section id="apply" className="site-container scroll-mt-28 pb-12 sm:pb-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:sticky lg:top-28 lg:col-span-5">
              <h2 className="section-title">Partner requirements</h2>
              <ul className="card-muted mt-8 space-y-4 p-6 sm:p-8">
                {requirements.map((requirement, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-ink-1000" />
                    <span className="text-sm text-ink-800 sm:text-base">{requirement}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-6 sm:p-8 lg:col-span-7">
              <h2 className="text-2xl font-bold tracking-tight text-ink-1000 sm:text-3xl">Apply now</h2>
              <p className="mt-2 text-sm text-ink-600 sm:text-base">
                Fill out the form below and our partnerships team will be in touch.
              </p>

              {submitted ? (
                <div className="py-10 text-center sm:py-12">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-100">
                    <CheckCircle className="h-8 w-8 text-brand-700" />
                  </span>
                  <h3 className="mt-6 text-xl font-bold tracking-tight text-ink-1000 sm:text-2xl">
                    Application Submitted Successfully!
                  </h3>
                  <p className="mx-auto mt-3 max-w-md text-sm text-ink-600 sm:text-base">
                    Thank you for your interest in partnering with us. Our team will review your application and get back to you within 2 business days.
                  </p>
                  <button type="button" onClick={() => setSubmitted(false)} className="btn-outline mt-6">
                    Submit Another Application
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  {error && (
                    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4">
                      <p className="text-sm font-medium text-red-800">{error}</p>
                    </div>
                  )}

                  {/* Company Name */}
                  <div>
                    <label htmlFor="companyName" className="field-label">
                      Company Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="companyName"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      placeholder="Your company name"
                      required
                      className="field"
                    />
                  </div>

                  {/* Contact Name */}
                  <div>
                    <label htmlFor="contactName" className="field-label">
                      Contact Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="contactName"
                      name="contactName"
                      value={formData.contactName}
                      onChange={handleChange}
                      placeholder="Your full name"
                      required
                      className="field"
                    />
                  </div>

                  {/* Email and Phone */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="email" className="field-label">
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="business@example.com"
                        required
                        className="field"
                      />
                    </div>
                    <div>
                      <label htmlFor="phone" className="field-label">
                        Phone <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Your phone number"
                        required
                        className="field"
                      />
                    </div>
                  </div>

                  {/* Website */}
                  <div>
                    <label htmlFor="website" className="field-label">
                      Website
                    </label>
                    <input
                      type="url"
                      id="website"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      placeholder="https://yourcompany.com"
                      className="field"
                    />
                  </div>

                  {/* Business Description */}
                  <div>
                    <label htmlFor="businessDescription" className="field-label">
                      Tell us about your business
                    </label>
                    <textarea
                      id="businessDescription"
                      name="businessDescription"
                      value={formData.businessDescription}
                      onChange={handleChange}
                      placeholder="Briefly describe your business, experience, and why you'd like to partner with us..."
                      rows={6}
                      className="field resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <button type="submit" disabled={loading} className="btn-accent w-full py-3.5 text-base">
                    {loading ? (
                      <>
                        <Loader className="h-5 w-5 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <span>Submit Application</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* Contact CTA */}
        <section className="site-container pb-12 sm:pb-16">
          <div className="flex flex-col gap-6 rounded-4xl bg-ink-100 px-6 py-10 sm:px-12 sm:py-12 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-white">
                <Mail className="h-5 w-5 text-ink-1000" />
              </span>
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-ink-1000 sm:text-3xl">Have questions?</h2>
                <p className="mt-2 max-w-xl text-sm text-ink-600 sm:text-base">
                  Our team is here to help. Get in touch to learn more about becoming a partner.
                </p>
              </div>
            </div>
            <a
              href="mailto:support@recyclemydevice.co.uk"
              className="link-underline inline-flex min-h-10 min-w-0 items-center self-start text-sm sm:text-base md:self-auto"
            >
              <span className="min-w-0 break-all">support@recyclemydevice.co.uk</span>
            </a>
          </div>
        </section>
        <PageExtras />
      </main>

      <Footer />
    </div>
  );
}
