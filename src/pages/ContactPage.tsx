import React, {useState} from 'react';
import {ArrowRight, Check} from 'lucide-react';
import {SITE_CONFIG} from '../config/siteConfig';
import {Link} from '../lib/router';
import {SeoHead} from '../components/SeoHead';
import {SocialIcons} from '../components/SocialIcons';
import {StudioMap} from '../components/StudioMap';
import {SiteImage} from '../components/SiteImage';

interface ContactResponse {
  reference: string;
  receivedAt: string;
  message: string;
}

const STUDIO_GALLERY = [
  {
    src: SITE_CONFIG.media.heroAmg,
    alt: 'Performance coupe inside the Zoldani Auto Salon detailing bay',
  },
  {
    src: SITE_CONFIG.media.studioBay,
    alt: 'Controlled lighting inspection bay at Zoldani Auto Salon Dunfermline',
  },
  {
    src: SITE_CONFIG.media.workBmwM2,
    alt: 'Completed BMW M2 Coupe paint protection installation in the studio',
  },
] as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [agreed, setAgreed] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<ContactResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 8) {
      nextErrors.message = 'Please add a short note about your vehicle or enquiry.';
    }
    if (!agreed) {
      nextErrors.agreed = 'Please agree to the Privacy Policy before submitting.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          message: message.trim(),
          privacyAccepted: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.fieldErrors && typeof data.fieldErrors === 'object') {
          setErrors(data.fieldErrors);
        }
        setServerError(data?.error || 'Could not send your message. Please try again.');
        return;
      }
      setConfirmation(data as ContactResponse);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setAgreed(false);
      setErrors({});
    } catch {
      setServerError('Network error while sending your message. Please try again or call the studio.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Contact Us & Location | Zoldani Auto Salon Dunfermline"
        description="Contact Zoldani Auto Salon at Unit 9, 13 Dickson St, Dunfermline KY12 7SL or call 01383 271988 for detailing, machine polishing, ceramic coating, and PPF enquiries."
        pathname="/contact"
      />

      {/* Section 1: CONTACT US — asymmetric editorial split matching layout reference */}
      <section
        id="contact-form"
        className="scroll-mt-20 bg-[#F4F2ED] pt-12 pb-16 text-[#141413] md:pt-16 md:pb-24"
      >
        <div className="salon-container">
          <h1
            className="font-display font-bold uppercase tracking-[-0.03em] text-[#141413]"
            style={{fontSize: 'clamp(2.65rem, 6vw, 4.75rem)', lineHeight: 0.98}}
          >
            Contact Us
          </h1>

          <div className="mt-10 grid grid-cols-1 gap-12 lg:mt-14 lg:grid-cols-12 lg:items-start lg:gap-16">
            {/* Left column: studio details, address link, phone link, social icons */}
            <div className="flex flex-col gap-8 lg:col-span-5">
              <p className="max-w-[40ch] text-[15.5px] leading-[1.6] text-[#353532]">
                {SITE_CONFIG.brandName} is located in Dunfermline, Fife, Scotland. You can reach us
                by phone, send a message using the form, or arrange a studio visit.
              </p>

              <div className="space-y-6">
                <div>
                  <a
                    href={SITE_CONFIG.contact.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-start gap-2 font-display text-[19px] font-semibold leading-[1.3] tracking-[-0.015em] text-[#141413] transition-opacity hover:opacity-75 sm:text-[21px]"
                  >
                    <span>{SITE_CONFIG.contact.addressLine1}</span>
                    <ArrowRight
                      className="mt-1.5 h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </a>
                  <p className="mt-2 text-[14px] text-[#52524E]">
                    By appointment · Serving {SITE_CONFIG.serviceAreas.slice(0, 4).join(', ')}
                  </p>
                </div>

                <div>
                  <a
                    href={SITE_CONFIG.contact.phoneHref}
                    className="group inline-flex items-center gap-2 font-display text-[20px] font-semibold tracking-[-0.015em] text-[#141413] transition-opacity hover:opacity-75 sm:text-[22px]"
                  >
                    <span>{SITE_CONFIG.contact.phoneDisplay}</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </a>
                </div>

                <div className="pt-1">
                  <SocialIcons tone="dark" showMap={false} />
                </div>
              </div>
            </div>

            {/* Right column: clean bordered underline contact form */}
            <div className="lg:col-span-7 lg:pl-8">
              <div className="rounded-[6px] border border-black/12 bg-[#FAF8F4] p-7 sm:p-10">
                {confirmation ? (
                  <div className="space-y-4 py-6">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#101010] text-[#F4F2ED]">
                      <Check className="h-5 w-5" strokeWidth={2} />
                    </div>
                    <h2 className="type-h3 text-[#141413]">Enquiry received.</h2>
                    <p className="max-w-[46ch] text-[15px] leading-[1.6] text-[#52524E]">
                      {confirmation.message}
                    </p>
                    <p className="font-mono text-[12px] text-[#52524E]">
                      Reference: {confirmation.reference}
                    </p>
                    <button
                      type="button"
                      onClick={() => setConfirmation(null)}
                      className="mt-2 inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-full border border-black/20 px-6 text-[13px] font-medium text-[#141413] transition-colors hover:border-black/50"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    <p className="text-[15px] font-medium text-[#141413]">
                      Get in touch or fill out this form:
                    </p>

                    {serverError && (
                      <div
                        role="alert"
                        className="rounded-[6px] border border-red-900/20 bg-red-50 px-4 py-3 text-[13px] text-red-900"
                      >
                        {serverError}
                      </div>
                    )}

                    <div>
                      <label htmlFor="contact-name" className="sr-only">
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        autoComplete="name"
                        placeholder="Name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setErrors((prev) => ({...prev, name: ''}));
                        }}
                        className="w-full border-b border-black/20 bg-transparent py-2.5 text-[15px] text-[#141413] placeholder:text-[#767670] focus:border-[#141413] focus:outline-none"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-[12px] text-red-800">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="sr-only">
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        autoComplete="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setErrors((prev) => ({...prev, email: ''}));
                        }}
                        className="w-full border-b border-black/20 bg-transparent py-2.5 text-[15px] text-[#141413] placeholder:text-[#767670] focus:border-[#141413] focus:outline-none"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-[12px] text-red-800">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-phone" className="sr-only">
                        Phone (optional)
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="Phone (optional)"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          setErrors((prev) => ({...prev, phone: ''}));
                        }}
                        className="w-full border-b border-black/20 bg-transparent py-2.5 text-[15px] text-[#141413] placeholder:text-[#767670] focus:border-[#141413] focus:outline-none"
                      />
                      {errors.phone && (
                        <p className="mt-1.5 text-[12px] text-red-800">{errors.phone}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="sr-only">
                        Describe your vehicle or enquiry
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        placeholder="Describe your vehicle and how we can help"
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          setErrors((prev) => ({...prev, message: ''}));
                        }}
                        className="w-full resize-none border-b border-black/20 bg-transparent py-2.5 text-[15px] text-[#141413] placeholder:text-[#767670] focus:border-[#141413] focus:outline-none"
                      />
                      {errors.message && (
                        <p className="mt-1.5 text-[12px] text-red-800">{errors.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-[1.45] text-[#52524E]">
                        <input
                          type="checkbox"
                          checked={agreed}
                          onChange={(e) => {
                            setAgreed(e.target.checked);
                            setErrors((prev) => ({...prev, agreed: ''}));
                          }}
                          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#101010]"
                        />
                        <span>
                          By submitting this form, you agree to our{' '}
                          <Link
                            to="/privacy"
                            className="font-medium text-[#141413] underline underline-offset-2"
                          >
                            Privacy Policy
                          </Link>
                          .
                        </span>
                      </label>
                      {errors.agreed && (
                        <p className="mt-1.5 text-[12px] text-red-800">{errors.agreed}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[46px] min-w-[168px] cursor-pointer items-center justify-center rounded-[4px] bg-[#101010] px-8 text-[14px] font-semibold text-[#F4F2ED] transition-colors duration-200 hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? 'Sending…' : 'Submit'}
                    </button>
                  </form>
                )}
              </div>

              <p className="mt-4 text-[13px] text-[#52524E]">
                Prefer a tailored protection breakdown?{' '}
                <Link
                  to="/#quote"
                  className="font-medium text-[#141413] underline underline-offset-4 hover:opacity-75"
                >
                  Open the Quote Configurator
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: HOW TO FIND US — full-width live map + 3-photo studio row */}
      <section className="bg-[#F4F2ED] pb-20 text-[#141413] md:pb-28">
        <div className="salon-container">
          <h2
            className="font-display font-bold uppercase tracking-[-0.03em] text-[#141413]"
            style={{fontSize: 'clamp(2.25rem, 4.8vw, 3.75rem)', lineHeight: 1.02}}
          >
            How to Find Us
          </h2>

          <div className="mt-8">
            <StudioMap heightClass="h-[340px] sm:h-[430px]" showOpenButton theme="light" />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {STUDIO_GALLERY.map((photo) => (
              <div
                key={photo.src}
                className="aspect-[16/10] overflow-hidden rounded-[6px] bg-[#E9E6DF]"
              >
                <SiteImage
                  src={photo.src}
                  alt={photo.alt}
                  className="h-full w-full"
                  imgClassName="object-center"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
