import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PageIntro from '../components/PageIntro';
import { customerAPI } from '../services/api';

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

    } catch (error: any) {
      console.error('Contact form submission error:', error);
      
      setSubmitStatus({
        type: 'error',
        message: error.message || 'Failed to send message. Please try again or contact us directly.',
      });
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
    <div className="min-h-screen bg-night-950">
      <Header />

      <main>
        <PageIntro title="Contact us" text="We reply within 24 hours." />

        <section className="site-container grid gap-12 py-12 sm:py-16 lg:grid-cols-[1fr,1.6fr] lg:gap-20">
          <div className="space-y-2 text-lg lg:order-none">
            <p>
              <a
                href="mailto:support@recyclemydevice.co.uk"
                className="break-words text-white transition-colors hover:text-brand"
              >
                support@recyclemydevice.co.uk
              </a>
            </p>
            <p>
              <a href="tel:03301234567" className="text-white transition-colors hover:text-brand">
                0330 123 4567
              </a>
            </p>
            <p className="text-base text-night-400">Mon to Fri 9am to 6pm, Sat 10am to 4pm</p>
          </div>

          <div>
            {submitStatus.type && (
              <p
                role={submitStatus.type === 'success' ? 'status' : 'alert'}
                className={`mb-6 rounded-2xl border p-4 ${
                  submitStatus.type === 'success'
                    ? 'border-brand/30 bg-brand/10 text-brand'
                    : 'border-red-500/25 bg-red-500/10 text-red-300'
                }`}
              >
                {submitStatus.message}
              </p>
            )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Full name and Email */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="fullName" className="field-label">
                        Full name
                      </label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                        className="field text-base sm:text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="field-label">
                        Email
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="field text-base sm:text-sm"
                      />
                    </div>
                  </div>

                  {/* Order Number and Subject */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="orderNumber" className="field-label">
                        Order number (optional)
                      </label>
                      <input
                        type="text"
                        id="orderNumber"
                        name="orderNumber"
                        value={formData.orderNumber}
                        onChange={handleChange}
                        className="field text-base sm:text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="subject" className="field-label">
                        Subject
                      </label>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        className="field text-base sm:text-sm"
                      />
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label htmlFor="message" className="field-label">
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows={6}
                      className="field resize-none text-base sm:text-sm"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-accent h-12 w-full px-8 sm:w-auto"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <span>Send message</span>
                    )}
                  </button>
                </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
