import {ArrowUpRight} from 'lucide-react';
import {SITE_CONFIG} from '../config/siteConfig';
import {Link} from '../lib/router';
import {SeoHead} from '../components/SeoHead';

export function PrivacyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy & Terms | Zoldani Auto Salon Dunfermline"
        description="Privacy Policy and Terms of Use for Zoldani Auto Salon in Dunfermline, covering enquiry submissions, phone contact, and Google Maps integration."
        pathname="/privacy"
      />

      <section className="salon-section bg-[#F4F2ED] text-[#141413]">
        <div className="salon-container max-w-3xl">
          <p className="text-[12px] font-medium tracking-[0.04em] text-[#52524E]">
            Legal · {SITE_CONFIG.brandName}
          </p>
          <h1 className="type-hero mt-3 text-[#141413]">Privacy Policy &amp; Terms</h1>
          <p className="mt-4 text-[15px] leading-[1.65] text-[#52524E]">
            Last updated: December 2026. This policy explains how {SITE_CONFIG.brandName}{' '}
            handles personal information submitted through this website and outlines terms
            applicable to our online services.
          </p>

          <div className="mt-12 space-y-10 border-t border-black/12 pt-10 text-[15px] leading-[1.7] text-[#353532]">
            <section>
              <h2 className="type-h3 text-[#141413]">1. Information we collect</h2>
              <p className="mt-3">
                When you submit the contact form or quote configurator, we collect the details you
                choose to provide, such as your name, email address, phone number, vehicle make
                and model, registration (if supplied), service preferences, and project message.
              </p>
            </section>

            <section>
              <h2 className="type-h3 text-[#141413]">2. How we use your details</h2>
              <p className="mt-3">
                We use enquiry details solely to respond to your question, assess paintwork or
                protection requirements, prepare a written estimate, and arrange studio
                appointments. We do not sell, rent, or trade your personal information with third
                parties for marketing.
              </p>
            </section>

            <section>
              <h2 className="type-h3 text-[#141413]">3. Maps &amp; third-party links</h2>
              <p className="mt-3">
                This website integrates Google Maps features to display our Dunfermline studio
                location and provide directions. Use of Google Maps features is subject to the{' '}
                <a
                  href="https://maps.google.com/help/terms_maps/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#141413] underline underline-offset-4"
                >
                  Google Maps / Google Earth Additional Terms of Service
                </a>{' '}
                and the{' '}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#141413] underline underline-offset-4"
                >
                  Google Privacy Policy
                </a>
                .
              </p>
              <p className="mt-3">
                Links to external platforms such as Facebook, Instagram, and Google Maps open
                outside this website and are governed by their respective privacy policies.
              </p>
            </section>

            <section>
              <h2 className="type-h3 text-[#141413]">4. Data retention &amp; your rights</h2>
              <p className="mt-3">
                Enquiry information is retained only for as long as necessary to handle your
                request, manage active bookings, and comply with UK legal obligations. Under UK
                data protection law (UK GDPR), you may request access to, correction of, or
                deletion of your personal details at any time.
              </p>
            </section>

            <section>
              <h2 className="type-h3 text-[#141413]">5. Contact details</h2>
              <div className="mt-3 rounded-[10px] border border-black/12 bg-[#FAF8F4] p-6 text-[14px] leading-[1.65] text-[#141413]">
                <p className="font-semibold">{SITE_CONFIG.brandName}</p>
                <p className="mt-1 text-[#52524E]">{SITE_CONFIG.contact.addressLine1}</p>
                <p className="mt-2">
                  Telephone:{' '}
                  <a
                    href={SITE_CONFIG.contact.phoneHref}
                    className="font-medium underline underline-offset-4"
                  >
                    {SITE_CONFIG.contact.phoneDisplay}
                  </a>
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <Link
                    to="/contact#contact-form"
                    className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#101010] px-6 text-[13px] font-semibold text-[#F4F2ED] transition-colors hover:bg-[#262626]"
                  >
                    Go to Contact Form
                  </Link>
                  <a
                    href={SITE_CONFIG.contact.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-black/20 px-5 text-[13px] font-medium text-[#141413] transition-colors hover:border-black/50"
                  >
                    Open in Google Maps
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}
