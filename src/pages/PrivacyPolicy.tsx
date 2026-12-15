import type { ReactNode } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PageIntro from '../components/PageIntro';

const listClass = 'list-disc space-y-2 pl-5 marker:text-night-500';

interface PolicySection {
  id: string;
  title: string;
  content: ReactNode;
}

const sections: PolicySection[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    content: (
      <>
        <p>
          At Recycle My Device, we are committed to protecting and respecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your personal information when you use our website and services.
        </p>
        <p>
          By using Recycle My Device, you agree to the collection and use of information in accordance with this policy.
        </p>
      </>
    ),
  },
  {
    id: 'who-we-are',
    title: 'Who We Are',
    content: (
      <p>
        Recycle My Device is a phone comparison and recycling platform based in the United Kingdom. We help users compare prices from trusted recycling companies to get the best value for their old devices.
      </p>
    ),
  },
  {
    id: 'information-we-collect',
    title: 'Information We Collect',
    content: (
      <>
        <p>We collect the following types of information:</p>

        <div className="pt-2">
          <h3 className="!mt-0">Personal Information</h3>
          <p className="mb-2">When you place an order through our website, we collect:</p>
          <ul className={listClass}>
            <li>Full name (first name and last name)</li>
            <li>Email address</li>
            <li>Phone number</li>
            <li>Home address (for device collection)</li>
            <li>Bank account details (for payment processing)</li>
          </ul>
        </div>

        <div className="pt-2">
          <h3 className="!mt-0">Device Information</h3>
          <ul className={listClass}>
            <li>Device model and storage capacity</li>
            <li>Device condition</li>
            <li>Selected buyer and price</li>
          </ul>
        </div>

        <div className="pt-2">
          <h3 className="!mt-0">Technical Information</h3>
          <ul className={listClass}>
            <li>IP address</li>
            <li>Browser type and version</li>
            <li>Device type</li>
            <li>Pages visited and time spent on site</li>
            <li>Cookies and similar technologies</li>
          </ul>
        </div>
      </>
    ),
  },
  {
    id: 'how-we-use-your-information',
    title: 'How We Use Your Information',
    content: (
      <>
        <p>We use your personal information to:</p>
        <ul className={listClass}>
          <li>Process your device trade-in order</li>
          <li>Share necessary details with your chosen recycling company</li>
          <li>Send order confirmations and updates</li>
          <li>Respond to your enquiries and provide customer support</li>
          <li>Improve our website and services</li>
          <li>Send marketing communications (with your consent)</li>
          <li>Comply with legal obligations</li>
        </ul>
      </>
    ),
  },
  {
    id: 'sharing-your-information',
    title: 'Sharing Your Information',
    content: (
      <>
        <p>We share your information with:</p>
        <ul className={listClass}>
          <li><strong>Recycling Partners:</strong> Your order details are shared with your chosen buyer to process your trade-in</li>
          <li><strong>Service Providers:</strong> Third parties who help us operate our website and services</li>
          <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
        </ul>
        <p>We never sell your personal information to third parties for marketing purposes.</p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies',
    content: (
      <>
        <p>We use cookies to improve your experience on our website. Cookies help us:</p>
        <ul className={listClass}>
          <li>Remember your preferences</li>
          <li>Understand how you use our website</li>
          <li>Improve our services</li>
          <li>Show relevant content</li>
        </ul>
        <p>
          You can control cookies through your browser settings. Disabling cookies may affect your experience on our website.
        </p>
      </>
    ),
  },
  {
    id: 'data-security',
    title: 'Data Security',
    content: (
      <p>
        We implement appropriate security measures to protect your personal information against unauthorised access, alteration, disclosure, or destruction. This includes encryption, secure servers, and regular security assessments. However, no method of transmission over the internet is 100% secure.
      </p>
    ),
  },
  {
    id: 'data-retention',
    title: 'Data Retention',
    content: (
      <p>
        We retain your personal information for as long as necessary to provide our services and comply with legal obligations. Order information is typically retained for 6 years for accounting and legal purposes.
      </p>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your Rights (GDPR)',
    content: (
      <>
        <p>Under UK GDPR, you have the following rights:</p>
        <ul className={listClass}>
          <li><strong>Access:</strong> Request a copy of your personal data</li>
          <li><strong>Rectification:</strong> Correct inaccurate or incomplete data</li>
          <li><strong>Erasure:</strong> Request deletion of your data ("right to be forgotten")</li>
          <li><strong>Restriction:</strong> Request restriction of processing</li>
          <li><strong>Portability:</strong> Receive your data in a portable format</li>
          <li><strong>Objection:</strong> Object to processing for marketing purposes</li>
        </ul>
        <p>
          To exercise any of these rights, please contact us at{' '}
          <a href="mailto:privacy@recyclemydevice.co.uk" className="link-underline break-words">
            privacy@recyclemydevice.co.uk
          </a>
        </p>
      </>
    ),
  },
  {
    id: 'third-party-links',
    title: 'Third-Party Links',
    content: (
      <p>
        Our website may contain links to third-party websites. We are not responsible for the privacy practices of these websites. We encourage you to read their privacy policies.
      </p>
    ),
  },
  {
    id: 'childrens-privacy',
    title: "Children's Privacy",
    content: (
      <p>
        Our services are not intended for individuals under 18 years of age. We do not knowingly collect personal information from children.
      </p>
    ),
  },
  {
    id: 'changes-to-this-policy',
    title: 'Changes to This Policy',
    content: (
      <p>
        We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated revision date. We encourage you to review this policy periodically.
      </p>
    ),
  },
  {
    id: 'contact-us',
    title: 'Contact Us',
    content: (
      <>
        <p>If you have any questions about this Privacy Policy or how we handle your data, please contact us:</p>
        <ul className="space-y-2">
          <li>
            <strong>Email:</strong>{' '}
            <a href="mailto:privacy@recyclemydevice.co.uk" className="link-underline break-words">
              privacy@recyclemydevice.co.uk
            </a>
          </li>
          <li>
            <strong>Phone:</strong>{' '}
            <a href="tel:03301234567" className="link-underline">
              0330 123 4567
            </a>
          </li>
        </ul>
      </>
    ),
  },
];

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-night-950">
      <Header />

      <main>
        <PageIntro title="Privacy policy" text="Last updated: February 2026" />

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
