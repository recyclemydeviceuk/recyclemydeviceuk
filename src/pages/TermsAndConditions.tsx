import type { ReactNode } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PageIntro from '../components/PageIntro';

const listClass = 'list-disc space-y-2 pl-5 marker:text-night-500';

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
          <li>The device not being locked to a network (unless stated)</li>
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
          <li><strong>Like New:</strong> Device in perfect condition with no visible wear</li>
          <li><strong>Good:</strong> Minor signs of use, fully functional with light scratches</li>
          <li><strong>Fair:</strong> Noticeable wear but fully functional</li>
          <li><strong>Poor:</strong> Heavy wear, scratches, or minor damage but still working</li>
          <li><strong>Faulty:</strong> Device has functional issues or significant damage</li>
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
    id: 'limitation-of-liability',
    title: '7. Limitation of Liability',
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
    title: '8. Intellectual Property',
    content: (
      <p>
        All content on this website, including text, graphics, logos, and software, is the property of Recycle My Device and is protected by copyright laws. Unauthorised reproduction or distribution is prohibited.
      </p>
    ),
  },
  {
    id: 'changes-to-terms',
    title: '9. Changes to Terms',
    content: (
      <p>
        We reserve the right to modify these Terms and Conditions at any time. Changes will be effective immediately upon posting to this website. Your continued use of our services constitutes acceptance of any changes.
      </p>
    ),
  },
  {
    id: 'governing-law',
    title: '10. Governing Law',
    content: (
      <p>
        These Terms and Conditions are governed by and construed in accordance with the laws of England and Wales. Any disputes shall be subject to the exclusive jurisdiction of the courts of England and Wales.
      </p>
    ),
  },
  {
    id: 'contact-us',
    title: '11. Contact Us',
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
    <div className="min-h-screen bg-night-950">
      <Header />

      <main>
        <PageIntro title="Terms and conditions" text="Last updated: February 2026" />

        <article className="site-container py-12 sm:py-16">
          <div className="prose-site max-w-3xl space-y-12 [&_strong]:font-semibold [&_strong]:text-white">
            {sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-28">
                <h2 className="!mt-0">{section.title}</h2>
                <div className="space-y-4">{section.content}</div>
              </section>
            ))}
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
