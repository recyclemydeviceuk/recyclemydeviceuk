import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import PageExtras from '../components/page/PageExtras';
import PageHeading from '../components/page/PageHeading';
import Footer from '../components/Footer';
import { POSTAGE } from '../data/postage';
import Seo from '../seo/Seo';

const listClass = 'list-disc space-y-2 pl-5 marker:text-ink-400';

interface TermsSection {
  id: string;
  title: string;
  content: ReactNode;
}

const sections: TermsSection[] = [
  {
    id: 'introduction',
    title: '1. Introduction',
    content: (
      <>
        <p>
          Welcome to Recycle My Device. By using our website and services, you agree to comply with and be bound by these Terms and Conditions. Please read them carefully before using our comparison and recycling services.
        </p>
        <p>
          The term "Recycle My Device", "us", "we", or "our" refers to the owner of this website. The term "you" refers to the user or viewer of our website and services.
        </p>
      </>
    ),
  },
  {
    id: 'our-services',
    title: '2. Our Services',
    content: (
      <>
        <p>
          Recycle My Device provides a comparison platform that allows you to compare prices from multiple phone recycling companies. We act as an intermediary between you and the recycling companies (referred to as "Buyers").
        </p>
        <ul className={listClass}>
          <li>We compare prices from trusted UK recycling companies</li>
          <li>We facilitate the connection between you and the Buyer</li>
          <li>The actual transaction is between you and the Buyer directly</li>
          <li>We do not purchase devices ourselves</li>
        </ul>
      </>
    ),
  },
  {
    id: 'price-quotes',
    title: '3. Price Quotes',
    content: (
      <>
        <p>All prices displayed on our website are provided by our partner recycling companies and are subject to:</p>
        <ul className={listClass}>
          <li>The condition of your device matching your selection</li>
          <li>The device being fully functional as described</li>
          <li>The device not being reported lost or stolen</li>
          <li>Prices may change without notice based on market conditions</li>
        </ul>
      </>
    ),
  },
  {
    id: 'device-conditions',
    title: '4. Device Conditions',
    content: (
      <>
        <p>When selling your device, you must accurately describe its condition:</p>
        <ul className={listClass}>
          <li><strong>New:</strong> Like new, with no signs of use</li>
          <li><strong>Working:</strong> Your device must work perfectly, with no chips, dents or cracks. Signs of use are acceptable.</li>
          <li><strong>Broken:</strong> Chipped, dented, cracked or not fully working, but it still turns on</li>
        </ul>
        <p>
          If your device condition differs from your description, the Buyer may revise the offer or return the device at your expense.
        </p>
      </>
    ),
  },
  {
    id: 'your-responsibilities',
    title: '5. Your Responsibilities',
    content: (
      <>
        <p>Before sending your device, you must:</p>
        <ul className={listClass}>
          <li>Back up and remove all personal data</li>
          <li>Sign out of all accounts (iCloud, Google, Samsung, etc.)</li>
          <li>Disable Find My iPhone/Android or any device locks</li>
          <li>Remove SIM cards and memory cards</li>
          <li>Perform a factory reset</li>
          <li>Ensure you are the legal owner of the device</li>
        </ul>
      </>
    ),
  },
  {
    id: 'payment',
    title: '6. Payment',
    content: (
      <>
        <p>Payment is processed by the Buyer directly. Payment methods and timescales vary by Buyer but typically:</p>
        <ul className={listClass}>
          <li>Payment is made within 1-3 working days of device inspection</li>
          <li>Bank transfer is the standard payment method</li>
          <li>You must provide accurate bank details</li>
          <li>We are not responsible for payment delays by Buyers</li>
        </ul>
      </>
    ),
  },
  {
    id: 'postage',
    title: '7. Postage and Compensation',
    content: (
      <>
        <p>We send postage labels by email within 24 hours, and dispatch postage packs the next working day. When you post your device:</p>
        <ul className={listClass}>
          <li>{POSTAGE.dropOff}</li>
          <li>{POSTAGE.cover}</li>
          <li>{POSTAGE.moreCover}</li>
          <li>{POSTAGE.important}</li>
        </ul>
      </>
    ),
  },
  {
    id: 'limitation-of-liability',
    title: '8. Limitation of Liability',
    content: (
      <>
        <p>While we strive to provide accurate information:</p>
        <ul className={listClass}>
          <li>We are not liable for any transactions between you and Buyers</li>
          <li>We do not guarantee the accuracy of prices displayed</li>
          <li>We are not responsible for devices lost in transit</li>
          <li>Our liability is limited to the maximum extent permitted by law</li>
        </ul>
      </>
    ),
  },
  {
    id: 'intellectual-property',
    title: '9. Intellectual Property',
    content: (
      <p>
        All content on this website, including text, graphics, logos, and software, is the property of Recycle My Device and is protected by copyright laws. Unauthorised reproduction or distribution is prohibited.
      </p>
    ),
  },
  {
    id: 'changes-to-terms',
    title: '10. Changes to Terms',
    content: (
      <p>
        We reserve the right to modify these Terms and Conditions at any time. Changes will be effective immediately upon posting to this website. Your continued use of our services constitutes acceptance of any changes.
      </p>
    ),
  },
  {
    id: 'governing-law',
    title: '11. Governing Law',
    content: (
      <p>
        These Terms and Conditions are governed by and construed in accordance with the laws of England and Wales. Any disputes shall be subject to the exclusive jurisdiction of the courts of England and Wales.
      </p>
    ),
  },
  {
    id: 'contact-us',
    title: '12. Contact Us',
    content: (
      <p>
        If you have any questions about these Terms and Conditions, please contact us at{' '}
        <a href="mailto:support@recyclemydevice.co.uk" className="link-underline break-words">
          support@recyclemydevice.co.uk
        </a>
      </p>
    ),
  },
];

export default function TermsAndConditions() {
  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="Terms and Conditions | Recycle My Device"
        description="The terms that apply when you use Recycle My Device to compare phone recycling prices and place an order."
        path="/terms-and-conditions"
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'Terms and Conditions', path: '/terms-and-conditions' },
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
                  Terms and Conditions
                </li>
              </ol>
            </nav>

            <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">
              <PageHeading>
                Terms and <span className="text-ink-800">conditions</span>
              </PageHeading>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-600 sm:text-lg">
              Please read these terms carefully before using our comparison and recycling services.
            </p>
            <p className="mt-6 inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink-1000">
              Last updated: December 2026
            </p>
          </div>
        </section>

        {/* Terms content */}
        <section className="site-container py-12 sm:py-16">
          <div className="lg:grid lg:grid-cols-12 lg:gap-12">
            <aside className="hidden lg:col-span-3 lg:block">
              <nav aria-label="On this page" className="sticky top-28">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-500">On this page</p>
                <ul className="border-l border-ink-200">
                  {sections.map((section) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="-ml-px block border-l border-transparent py-2.5 pl-4 text-sm text-ink-600 transition-colors hover:border-brand hover:text-brand-700"
                      >
                        {section.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>

            <article className="prose-site max-w-3xl divide-y divide-ink-200 lg:col-span-9 [&_strong]:font-semibold [&_strong]:text-ink-1000">
              {sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-28 py-8 first:pt-0 last:pb-0">
                  <h2 className="!mt-0">{section.title}</h2>
                  <div className="space-y-4">{section.content}</div>
                </section>
              ))}
            </article>
          </div>
        </section>
        <PageExtras />
      </main>

      <Footer />
    </div>
  );
}
