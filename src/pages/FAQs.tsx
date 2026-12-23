import { useState, useEffect } from 'react';
import { Plus, MessageCircle, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import PageExtras from '../components/page/PageExtras';
import PageHeading from '../components/page/PageHeading';
import Footer from '../components/Footer';
import { ApiFaq, FAQCategory, groupFaqs, STANDARD_FAQS } from '../data/faqs';
import Seo from '../seo/Seo';
import { useBuiltPageData } from '../seo/pageData';
import { faqAPI } from '../services/api';

// The API client's response interceptor unwraps `response.data`, so the
// resolved value is the backend payload rather than an AxiosResponse.
interface FAQResponse {
  success?: boolean;
  data?: ApiFaq[];
}

function FAQIntro() {
  return (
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
              FAQs
            </li>
          </ol>
        </nav>

        <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-ink-1000 sm:text-4xl lg:text-5xl">
          <PageHeading>
            Frequently asked <span className="text-ink-800">questions</span>
          </PageHeading>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-600 sm:text-lg">
          Everything you need to know about selling your phone with Recycle My Device.
        </p>
      </div>
    </section>
  );
}

export default function FAQs() {
  const [openIndex, setOpenIndex] = useState<string | null>(null);
  const [categories, setCategories] = useState<FAQCategory[]>(useBuiltPageData('/faqs')?.faqs || STANDARD_FAQS);

  const toggleFAQ = (index: string) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  useEffect(() => {
    const fetchFAQs = async () => {
      try {
        const response = (await faqAPI.getAll()) as unknown as FAQResponse;
        if (!response.success || !response.data?.length) return;
        setCategories(groupFaqs(response.data));
      } catch (error) {
        console.error('Error fetching FAQs:', error); // the standard answers stay on screen
      }
    };

    fetchFAQs();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="Phone Selling FAQs | Recycle My Device"
        description="Answers on selling your phone: condition grades, cracked screens, free postage, getting paid, wiping your data and what happens if the price changes."
        path="/faqs"
        crumbs={[
          { name: 'Home', path: '/' },
          { name: 'FAQs', path: '/faqs' },
        ]}
        schema={[
          {
            '@type': 'FAQPage',
            mainEntity: categories.flatMap(({ faqs }) =>
              faqs.map(({ question, answer }) => ({
                '@type': 'Question',
                name: question,
                acceptedAnswer: { '@type': 'Answer', text: answer },
              })),
            ),
          },
        ]}
      />
      <Header />

      <main>
        <FAQIntro />

        {/* FAQ Sections */}
        <section className="site-container pt-12 sm:pt-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Topic jump list */}
            <aside className="lg:col-span-4 xl:col-span-3">
              <nav aria-label="FAQ topics" className="lg:sticky lg:top-28">
                <p className="mb-3 text-sm font-semibold text-ink-1000">Jump to a topic</p>
                <ul className="flex flex-wrap gap-2 lg:flex-col">
                  {categories.map((category, categoryIndex) => (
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
              {categories.map((category, categoryIndex) => (
                <div key={categoryIndex} id={`faq-topic-${categoryIndex}`} className="scroll-mt-28">
                  <h2 className="mb-4 text-xl font-bold tracking-tight text-ink-1000 sm:text-2xl">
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
                            isOpen ? 'border-ink-100 bg-ink-100' : 'hover:border-ink-300'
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
                            <span className="text-base font-semibold text-ink-1000">
                              {faq.question}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full transition-colors ${
                                isOpen ? 'bg-brand text-white' : 'bg-ink-100 text-ink-1000'
                              }`}
                            >
                              <Plus
                                className={`h-4 w-4 transition-transform duration-200 ${
                                  isOpen ? 'rotate-45' : ''
                                }`}
                              />
                            </span>
                          </button>
                          {/* Always in the page, so search engines can read the answers */}
                          <div
                            id={panelId}
                            role="region"
                            aria-labelledby={buttonId}
                            hidden={!isOpen}
                            className="px-5 pb-5 sm:px-6 sm:pb-6"
                          >
                            <p className="whitespace-pre-line text-sm leading-relaxed text-ink-600 sm:text-base">{faq.answer}</p>
                          </div>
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
          <div className="flex flex-col items-center rounded-4xl bg-ink-100 px-6 py-12 text-center sm:px-12 sm:py-16">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <MessageCircle className="h-7 w-7" />
            </span>
            <h2 className="section-title mt-6">Still have questions?</h2>
            <p className="mt-3 max-w-xl text-base text-ink-600 sm:text-lg">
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
        <PageExtras />
      </main>

      <Footer />
    </div>
  );
}
