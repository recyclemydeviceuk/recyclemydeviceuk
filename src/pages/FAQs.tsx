import { useState, useEffect } from 'react';
import { Plus, MessageCircle, Loader2, AlertCircle, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { faqAPI } from '../services/api';

interface FAQ {
  question: string;
  answer: string;
}

interface FAQCategory {
  title: string;
  faqs: FAQ[];
}

// The API client's response interceptor unwraps `response.data`, so the
// resolved value is the backend payload rather than an AxiosResponse.
interface FAQResponse {
  success?: boolean;
  data?: Array<{ category: string; question: string; answer: string }>;
}

function FAQIntro() {
  return (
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
              FAQs
            </li>
          </ol>
        </nav>

        <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          Frequently asked <span className="text-night-100">questions</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-night-300 sm:text-lg">
          Everything you need to know about selling your phone with Recycle My Device.
        </p>
      </div>
    </section>
  );
}

export default function FAQs() {
  const [openIndex, setOpenIndex] = useState<string | null>(null);
  const [faqCategories, setFaqCategories] = useState<FAQCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const toggleFAQ = (index: string) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  useEffect(() => {
    const fetchFAQs = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = (await faqAPI.getAll()) as unknown as FAQResponse;
        
        if (response.success && response.data) {
          // Group FAQs by category
          const groupedFAQs: { [key: string]: FAQ[] } = {};
          
          response.data.forEach((faq) => {
            if (!groupedFAQs[faq.category]) {
              groupedFAQs[faq.category] = [];
            }
            groupedFAQs[faq.category].push({
              question: faq.question,
              answer: faq.answer,
            });
          });
          
          // Convert to FAQCategory array
          const categories: FAQCategory[] = Object.keys(groupedFAQs).map(category => ({
            title: category,
            faqs: groupedFAQs[category],
          }));
          
          setFaqCategories(categories);
        } else {
          setError('Failed to load FAQs');
        }
      } catch (err: any) {
        console.error('Error fetching FAQs:', err);
        setError(err.response?.data?.message || 'Failed to load FAQs. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchFAQs();
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-night-950">
        <Header />
        <main>
          <FAQIntro />
          <section className="site-container py-12 sm:py-16">
            <div role="status" className="flex min-h-[320px] flex-col items-center justify-center text-center">
              <Loader2 className="mb-4 h-10 w-10 animate-spin text-white" />
              <p className="text-night-300">Loading FAQs...</p>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-night-950">
        <Header />
        <main>
          <FAQIntro />
          <section className="site-container py-12 sm:py-16">
            <div className="card mx-auto flex max-w-lg flex-col items-center px-6 py-10 text-center sm:px-10">
              <AlertCircle className="mb-4 h-10 w-10 text-red-400" />
              <h2 className="text-2xl font-bold tracking-tight text-white">Failed to Load FAQs</h2>
              <p className="mt-2 text-night-300">{error}</p>
              <button type="button" onClick={() => window.location.reload()} className="btn-dark mt-6">
                Retry
              </button>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  const mockCategories: FAQCategory[] = [
    {
      title: 'Getting Started',
      faqs: [
        {
          question: 'How does Recycle My Device work?',
          answer: "We're a comparison website that helps you find the best price for your old phone. Simply search for your device, tell us its condition, and we'll show you quotes from multiple trusted UK recyclers. Choose the best offer, complete your order, and send your phone using the free postage label. Once received, you'll get paid directly to your bank account.",
        },
        {
          question: 'Is it free to use Recycle My Device?',
          answer: "Absolutely! Our service is completely free to use. We earn a small commission from our partner recyclers when you complete a sale, but this never affects the price you receive. There are no hidden fees or costs to you.",
        },
        {
          question: 'Which devices can I sell?',
          answer: "You can sell most smartphones including all iPhone models (from iPhone 6 onwards), Samsung Galaxy devices, and other popular brands. We also accept tablets and smartwatches. If you can't find your device, contact us and we'll try to help.",
        },
        {
          question: "How do I know I'm getting the best price?",
          answer: "We compare prices from over 20 trusted UK recyclers in real-time. Our comparison tool shows you all available offers so you can choose the one that suits you best - whether that's the highest price, fastest payment, or most trusted buyer.",
        },
      ],
    },
    {
      title: 'Device Condition',
      faqs: [
        {
          question: "How do I determine my device's condition?",
          answer: "We have 5 condition grades: Like New (perfect, no signs of use), Good (minor scratches, fully working), Fair (visible wear but functional), Poor (heavy wear or minor damage), and Faulty (broken screen, battery issues, etc.). Be honest - if your device doesn't match the condition you selected, the buyer may revise the price or return it.",
        },
        {
          question: 'What if my phone has a cracked screen?',
          answer: "Cracked screens are usually classified as 'Faulty' or 'Poor' condition. You can still sell devices with cracked screens, but the price will be lower. Some buyers specialise in damaged devices, so you might be surprised at what you can still get!",
        },
        {
          question: 'Does my phone need to be working to sell it?',
          answer: "No! Many buyers accept non-working or faulty devices. Just select 'Faulty' as the condition and describe what's wrong. You'll still get quotes - just at a reduced price.",
        },
        {
          question: 'What happens if the buyer disagrees with my condition assessment?',
          answer: "If the buyer inspects your device and finds it's in worse condition than described, they'll offer you a revised price. You can accept the new offer or ask for your device to be returned (you may need to pay return postage). That's why it's important to be honest upfront!",
        },
      ],
    },
    {
      title: 'Selling Process',
      faqs: [
        {
          question: 'What do I need to do before sending my phone?',
          answer: 'Before sending your device, you should: 1) Back up your data, 2) Sign out of all accounts (iCloud, Google, Samsung), 3) Disable Find My iPhone/Android, 4) Remove your SIM and memory cards, 5) Perform a factory reset. This protects your privacy and ensures smooth processing.',
        },
        {
          question: 'How do I send my phone?',
          answer: "After completing your order, you'll receive a FREE prepaid shipping label by email. Print it out, pack your phone securely (we recommend bubble wrap), attach the label, and drop it off at any Royal Mail location or collection point. Keep your proof of postage!",
        },
        {
          question: 'Is postage really free?',
          answer: "Yes! All orders include a free prepaid Royal Mail shipping label. You don't pay anything to send your device. Just print the label and drop it off.",
        },
        {
          question: 'Can I sell multiple phones at once?',
          answer: "Yes! You can add multiple devices to your order. Each device will need to be assessed and may go to different buyers depending on who offers the best price for each one.",
        },
        {
          question: 'How long does the process take?',
          answer: 'The whole process typically takes 5-7 days: 1-2 days for your device to arrive, 1-2 days for inspection, and 1-3 days for payment to reach your account. Some buyers offer same-day payment!',
        },
      ],
    },
    {
      title: 'Payment',
      faqs: [
        {
          question: 'How do I get paid?',
          answer: "Payment is sent directly to your UK bank account. When you place your order, you'll need to provide your bank details (account name, sort code, and account number). All major UK banks are supported.",
        },
        {
          question: 'How long does payment take?',
          answer: "Most buyers pay within 1-3 working days of receiving and inspecting your device. Some offer same-day payment! The payment speed is shown on each buyer's offer so you know what to expect.",
        },
        {
          question: 'Is my payment guaranteed?',
          answer: "Your payment is guaranteed based on the condition of your device. If it matches your description, you'll receive the quoted price. If there's a discrepancy, the buyer will offer a revised price which you can accept or decline.",
        },
        {
          question: "What if I don't receive payment?",
          answer: "All our partner buyers are vetted and trusted. If you experience any issues with payment, contact us immediately with your order number and we'll help resolve it. That's why we recommend keeping your postage receipt until payment is confirmed.",
        },
      ],
    },
    {
      title: 'Security & Data',
      faqs: [
        {
          question: 'Is my personal data safe?',
          answer: 'Yes. All buyers securely wipe devices before processing, permanently erasing all personal data. However, we strongly recommend doing a factory reset yourself before sending, just to be safe. Your order information is protected and only shared with your chosen buyer.',
        },
        {
          question: 'What happens to my old phone?',
          answer: "Depending on condition, your phone will either be refurbished and resold, recycled for parts, or responsibly disposed of following UK environmental regulations. Nothing goes to landfill - it's all about sustainability!",
        },
        {
          question: 'Are the buyers trustworthy?',
          answer: 'All buyers on our platform are vetted UK companies with established track records. We display their Trustpilot ratings and reviews so you can make an informed choice. We only work with reputable, reliable recyclers.',
        },
        {
          question: 'Is my bank information secure?',
          answer: 'Your bank details are encrypted and transmitted securely. We use industry-standard security measures to protect your information. Bank details are only used to process your payment and are not stored longer than necessary.',
        },
      ],
    },
    {
      title: 'Problems & Returns',
      faqs: [
        {
          question: 'What if I change my mind?',
          answer: "If you haven't sent your device yet, simply don't use the shipping label - there's no obligation. If you've already sent it and the buyer hasn't processed it yet, contact them directly to request its return.",
        },
        {
          question: 'What if my phone gets lost in the post?',
          answer: "All shipments are tracked. If your device doesn't arrive, contact us with your tracking number and proof of postage. We'll work with Royal Mail and the buyer to resolve the issue. That's why keeping your receipt is important!",
        },
        {
          question: 'The buyer offered a lower price than quoted. What can I do?',
          answer: 'If the buyer\'s inspection finds issues not mentioned in your original description, they may offer a revised price. You can accept it, negotiate, or request your device back (return postage may apply). Always be accurate about condition to avoid surprises.',
        },
        {
          question: 'How do I contact customer support?',
          answer: 'You can reach us by email at support@recyclemydevice.co.uk, by phone at 0330 123 4567 (Mon-Fri 9am-6pm), or through our contact form. We aim to respond within 24 hours.',
        },
      ],
    },
  ];

  // Use backend data if available, otherwise fallback to empty
  const displayCategories = faqCategories.length > 0 ? faqCategories : mockCategories;

  return (
    <div className="min-h-screen bg-night-950">
      <Header />

      <main>
        <FAQIntro />

        {/* FAQ Sections */}
        <section className="site-container pt-12 sm:pt-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Topic jump list */}
            <aside className="lg:col-span-4 xl:col-span-3">
              <nav aria-label="FAQ topics" className="lg:sticky lg:top-28">
                <p className="mb-3 text-sm font-semibold text-white">Jump to a topic</p>
                <ul className="flex flex-wrap gap-2 lg:flex-col">
                  {displayCategories.map((category, categoryIndex) => (
                    <li key={categoryIndex}>
                      <a
                        href={`#faq-topic-${categoryIndex}`}
                        className="pill pill-off min-h-10 text-left lg:w-full lg:justify-start"
                      >
                        {category.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>

            <div className="space-y-10 sm:space-y-12 lg:col-span-8 xl:col-span-9">
              {displayCategories.map((category, categoryIndex) => (
                <div key={categoryIndex} id={`faq-topic-${categoryIndex}`} className="scroll-mt-28">
                  <h2 className="mb-4 text-xl font-bold tracking-tight text-white sm:text-2xl">
                    {category.title}
                  </h2>
                  <div className="space-y-3">
                    {category.faqs.map((faq, faqIndex) => {
                      const indexKey = `${categoryIndex}-${faqIndex}`;
                      const isOpen = openIndex === indexKey;
                      const buttonId = `faq-question-${indexKey}`;
                      const panelId = `faq-answer-${indexKey}`;

                      return (
                        <div
                          key={faqIndex}
                          className={`card overflow-hidden transition-colors ${
                            isOpen ? 'border-white/[0.05] bg-white/[0.04]' : 'hover:border-white/[0.12]'
                          }`}
                        >
                          <button
                            type="button"
                            id={buttonId}
                            onClick={() => toggleFAQ(indexKey)}
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                          >
                            <span className="text-base font-semibold text-white">
                              {faq.question}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full transition-colors ${
                                isOpen ? 'bg-brand text-night-950' : 'bg-white/[0.04] text-white'
                              }`}
                            >
                              <Plus
                                className={`h-4 w-4 transition-transform duration-200 ${
                                  isOpen ? 'rotate-45' : ''
                                }`}
                              />
                            </span>
                          </button>
                          {isOpen && (
                            <div
                              id={panelId}
                              role="region"
                              aria-labelledby={buttonId}
                              className="px-5 pb-5 sm:px-6 sm:pb-6"
                            >
                              <p className="text-sm leading-relaxed text-night-300 sm:text-base">
                                {faq.answer}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Still Have Questions CTA */}
        <section className="site-container pt-12 sm:pt-16">
          <div className="flex flex-col items-center rounded-4xl bg-white/[0.04] px-6 py-12 text-center sm:px-12 sm:py-16">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand/15 text-white">
              <MessageCircle className="h-7 w-7" />
            </span>
            <h2 className="section-title mt-6">Still have questions?</h2>
            <p className="mt-3 max-w-xl text-base text-night-300 sm:text-lg">
              Can't find what you're looking for? We're always happy to help.
            </p>
            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link to="/contact" className="btn-accent">
                Contact Us
              </Link>
              <Link to="/sell-your-phone" className="btn-outline">
                Start Selling
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
