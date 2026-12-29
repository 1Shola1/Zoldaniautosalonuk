/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useState} from 'react';
import {APIProvider} from '@vis.gl/react-google-maps';
import {Header} from './components/Header';
import {Footer} from './components/Footer';
import {RouterProvider, useRouter, Link} from './lib/router';
import {BUILD_DOSSIERS, JOURNAL_ARTICLES, SERVICES} from './data/content';
import {HomePage} from './pages/HomePage';
import {ServicesPage} from './pages/ServicesPage';
import {ServiceDetailPage} from './pages/ServiceDetailPage';
import {WorkPage} from './pages/WorkPage';
import {WorkDetailPage} from './pages/WorkDetailPage';
import {AboutPage} from './pages/AboutPage';
import {JournalPage} from './pages/JournalPage';
import {JournalDetailPage} from './pages/JournalDetailPage';
import {ShopPage} from './pages/ShopPage';
import {ContactPage} from './pages/ContactPage';
import {PrivacyPage} from './pages/PrivacyPage';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || '';

function RouteView() {
  const {pathname} = useRouter();

  if (pathname === '/') return <HomePage />;
  if (pathname === '/services') return <ServicesPage />;
  if (pathname.startsWith('/services/')) {
    const slug = pathname.slice('/services/'.length);
    const service = SERVICES.find((item) => item.slug === slug);
    if (service) return <ServiceDetailPage service={service} />;
  }

  if (pathname === '/our-work') return <WorkPage />;
  if (pathname.startsWith('/our-work/')) {
    const slug = pathname.slice('/our-work/'.length);
    const build = BUILD_DOSSIERS.find((item) => item.slug === slug);
    if (build) return <WorkDetailPage build={build} />;
  }

  if (pathname === '/about') return <AboutPage />;

  if (pathname === '/journal') return <JournalPage />;
  if (pathname.startsWith('/journal/')) {
    const slug = pathname.slice('/journal/'.length);
    const article = JOURNAL_ARTICLES.find((item) => item.slug === slug);
    if (article) return <JournalDetailPage article={article} />;
  }

  if (pathname === '/shop') return <ShopPage />;
  if (pathname === '/contact') return <ContactPage />;
  if (pathname === '/privacy') return <PrivacyPage />;

  return (
    <section className="salon-section bg-[#101010] text-[#F4F2ED]">
      <div className="salon-container py-20">
        <p className="text-[12px] font-medium tracking-[0.04em] text-[#A7A7A0]">Page not found</p>
        <h1 className="type-hero mt-3 text-[#F4F2ED]">That route isn’t available.</h1>
        <p className="mt-4 max-w-[48ch] text-[16px] text-[#A7A7A0]">
          Return to the Zoldani Auto Salon homepage or browse our detailing and protection services.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            to="/"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#F4F2ED] px-7 text-[14px] font-semibold text-[#101010]"
          >
            Back to Home
          </Link>
          <Link
            to="/services"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-white/25 px-6 text-[14px] font-medium text-[#F4F2ED]"
          >
            View Services
          </Link>
        </div>
      </div>
    </section>
  );
}

function AppShell() {
  const [mapsQuotaReached, setMapsQuotaReached] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaReached(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  return (
    <RouterProvider>
      <div className="flex min-h-screen flex-col bg-[#101010] text-[#F4F2ED]">
        {mapsQuotaReached && (
          <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-amber-950 underline hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-[#F4F2ED] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#101010]"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main-content" className="flex-1">
          <RouteView />
        </main>
        <Footer />
      </div>
    </RouterProvider>
  );
}

export default function App() {
  if (MAPS_API_KEY) {
    return (
      <APIProvider
        apiKey={MAPS_API_KEY}
        region="GB"
        language="en-GB"
        libraries={['places', 'marker']}
      >
        <AppShell />
      </APIProvider>
    );
  }
  return <AppShell />;
}
