import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PageIntro from '../components/PageIntro';
import { recyclerApplicationAPI } from '../services/api';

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

  const requirements = [
    'Registered UK business with valid company registration',
    'Minimum 6 months experience in device recycling/refurbishment',
    'Ability to process payments within 3 business days',
    'Professional customer service standards',
    'Secure data wiping certification (ADISA preferred)',
    'Competitive pricing for all device conditions',
  ];

  return (
    <div className="min-h-screen bg-night-950">
      <Header />

      <main>
        <PageIntro title="Become a seller" text="Buy phones from UK customers through Recycle My Device." />

        <section className="site-container grid gap-12 py-12 sm:py-16 lg:grid-cols-[1fr,1.4fr] lg:gap-20">
          <div>
            <h2 className="text-2xl font-bold text-white">What you’ll need</h2>
            <ul className="mt-5 list-disc space-y-3 pl-5 text-night-300 marker:text-brand">
              {requirements.map((requirement) => (
                <li key={requirement}>{requirement}</li>
              ))}
            </ul>
            <a href="mailto:partnerships@recyclemydevice.co.uk" className="link-underline mt-8 inline-block break-all">
              partnerships@recyclemydevice.co.uk
            </a>
          </div>

          <div>
              {submitted ? (
                <div role="status">
                  <h2 className="text-2xl font-bold text-white">Application sent</h2>
                  <p className="mt-3 text-night-300">We’ll review it and reply within 2 business days.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {error && (
                    <div role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 p-4">
                      <p className="text-sm font-medium text-red-200">{error}</p>
                    </div>
                  )}

                  {/* Company name */}
                  <div>
                    <label htmlFor="companyName" className="field-label">
                      Company name
                    </label>
                    <input
                      type="text"
                      id="companyName"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      required
                      className="field"
                    />
                  </div>

                  {/* Contact name */}
                  <div>
                    <label htmlFor="contactName" className="field-label">
                      Contact name
                    </label>
                    <input
                      type="text"
                      id="contactName"
                      name="contactName"
                      value={formData.contactName}
                      onChange={handleChange}
                      required
                      className="field"
                    />
                  </div>

                  {/* Email and Phone */}
                  <div className="grid gap-5 sm:grid-cols-2">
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
                        className="field"
                      />
                    </div>
                    <div>
                      <label htmlFor="phone" className="field-label">
                        Phone
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        className="field"
                      />
                    </div>
                  </div>

                  {/* Website */}
                  <div>
                    <label htmlFor="website" className="field-label">
                      Website (optional)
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
                      About your business (optional)
                    </label>
                    <textarea
                      id="businessDescription"
                      name="businessDescription"
                      value={formData.businessDescription}
                      onChange={handleChange}
                      rows={4}
                      className="field resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <button type="submit" disabled={loading} className="btn-accent h-12 w-full px-8 sm:w-auto">
                    {loading ? (
                      <>
                        <Loader className="h-5 w-5 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <span>Apply</span>
                    )}
                  </button>
                </form>
              )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
