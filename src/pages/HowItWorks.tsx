import { Search, BarChart3, Send, Wallet, Shield, Zap, Award, Package, CheckCircle, User, Smartphone, FileText, Box, Receipt, ChevronRight, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function HowItWorks() {
  const steps = [
    {
      number: 1,
      icon: Search,
      title: 'Find Your Device',
      description: 'Search for your phone model using our easy search tool. Select your device\'s storage capacity and honestly assess its condition.',
    },
    {
      number: 2,
      icon: BarChart3,
      title: 'Compare Prices',
      description: 'Instantly see prices from multiple trusted UK recyclers. Compare ratings, payment speeds, and choose the best offer for you.',
    },
    {
      number: 3,
      icon: Send,
      title: 'Send Your Device',
      description: 'Complete your order and receive a FREE prepaid shipping label. Pack your device securely and drop it off at any Royal Mail location.',
    },
    {
      number: 4,
      icon: Wallet,
      title: 'Get Paid Fast',
      description: 'Once your device is received and inspected, payment is sent directly to your bank account - usually within 1-3 working days.',
    },
  ];

  const features = [
    {
      icon: Shield,
      title: '100% Safe & Secure',
      description: 'All our partner recyclers are vetted and trusted. Your data is wiped securely before any device is processed.',
    },
    {
      icon: Zap,
      title: 'Fast Payments',
      description: 'Most buyers pay within 1-3 working days of receiving your device. Some even offer same-day payment!',
    },
    {
      icon: Award,
      title: 'Best Prices Guaranteed',
      description: 'We compare prices from 20+ recyclers so you always get the best value for your old phone.',
    },
    {
      icon: Package,
      title: 'Free Postage',
      description: 'Every order comes with a FREE prepaid shipping label. No hidden costs, ever.',
    },
  ];

  const tips = [
    {
      icon: CheckCircle,
      title: 'Be Honest About Condition',
      description: 'Accurately describe your device\'s condition to avoid price revisions. If in doubt, select a lower condition grade.',
    },
    {
      icon: User,
      title: 'Remove All Accounts',
      description: 'Sign out of iCloud, Google, and Samsung accounts. Disable Find My iPhone/Android before sending.',
    },
    {
      icon: Smartphone,
      title: 'Factory Reset',
      description: 'Perform a factory reset to remove all personal data. Back up anything important first!',
    },
    {
      icon: FileText,
      title: 'Remove SIM & Memory Cards',
      description: 'Take out your SIM card and any external memory cards before posting. These cannot be returned.',
    },
    {
      icon: Box,
      title: 'Pack Securely',
      description: 'Use the packaging provided or wrap your device in bubble wrap to prevent damage during transit.',
    },
    {
      icon: Receipt,
      title: 'Keep Your Tracking Number',
      description: 'Hold onto your Royal Mail receipt until payment is confirmed. This protects you if anything goes wrong.',
    },
  ];

  return (
    <div className="min-h-screen bg-night-950">
      <Header />

      <main>
        {/* Intro banner */}
        <section className="site-container pt-6">
          <div className="relative isolate overflow-hidden rounded-4xl border border-white/[0.07] bg-night-900 px-6 py-12 sm:px-12 sm:py-16">
            <div aria-hidden="true" className="bg-grid absolute inset-0 -z-10 opacity-80" />
            <div aria-hidden="true" className="glow-lime absolute -right-32 -top-48 -z-10 h-[480px] w-[480px]" />
            <nav aria-label="Breadcrumb" className="text-sm text-night-300">
              <ol className="-my-2 flex flex-wrap items-center gap-1">
                <li>
                  <Link to="/" className="inline-flex min-h-10 items-center transition-colors hover:text-white">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-3.5 w-3.5" />
                </li>
                <li aria-current="page" className="font-medium text-white">
                  How It Works
                </li>
              </ol>
            </nav>

            <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              How it works{' '}
              <span className="block text-night-100">in 4 simple steps</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-night-300 sm:text-lg">
              Selling your old phone has never been easier. Compare prices, choose your buyer, and get paid fast.
            </p>
            <Link to="/sell-your-phone" className="btn-accent mt-8">
              Get Started Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Steps */}
        <section className="site-container py-12 sm:py-16" aria-labelledby="steps-heading">
          <h2 id="steps-heading" className="sr-only">
            The 4 steps
          </h2>
          <ol className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <li key={step.number} className="card flex flex-col p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-base font-bold text-night-950">
                      {step.number}
                    </span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand/15 text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <h3 className="mt-6 text-lg font-bold tracking-tight text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-night-300">{step.description}</p>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Why Choose Us */}
        <section className="site-container py-12 sm:py-16">
          <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-12">
            <h2 className="section-title">Why choose us?</h2>
            <p className="mt-3 text-base text-night-300 sm:text-lg">
              We make selling your phone simple, safe, and rewarding.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="card-muted p-6 sm:p-7">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand/15 text-white">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold tracking-tight text-white">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-night-300">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Before You Send */}
        <section className="site-container py-12 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <h2 className="section-title">Before you send your device</h2>
                <p className="mt-3 text-base text-night-300 sm:text-lg">
                  Follow these tips to ensure a smooth sale and get the best price.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:col-span-8">
              {tips.map((tip, index) => {
                const Icon = tip.icon;
                return (
                  <div key={index} className="card flex gap-4 p-5 sm:p-6">
                    <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-brand/15 text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold tracking-tight text-white sm:text-lg">{tip.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-night-300">{tip.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="site-container pt-12 sm:pt-16">
          <div className="border-gradient relative isolate overflow-hidden rounded-4xl bg-night-900 px-6 py-12 text-center sm:px-12 sm:py-16">
            <div aria-hidden="true" className="glow-lime absolute -bottom-48 left-1/2 -z-10 h-[400px] w-[640px] -translate-x-1/2" />
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
              Ready to sell your phone?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base text-night-600 sm:text-lg">
              Get an instant quote and see how much your device is worth today.
            </p>
            <Link to="/sell-your-phone" className="btn-accent mt-8">
              Get Your Quote
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
