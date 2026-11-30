import React, { useEffect } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/Toast';
import { ToastProvider } from './hooks/useToast';
import { BecomePartnerPage } from './pages/BecomePartnerPage';
import { ExploreServicesPage } from './pages/ExploreServicesPage';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { LegalPage } from './pages/LegalPage';
import { ManagerDashboardPage } from './pages/ManagerDashboardPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { OccasionPlannerPage } from './pages/OccasionPlannerPage';
import { OccasionVenuesPage } from './pages/OccasionVenuesPage';
import { ProviderDetailsPage } from './pages/ProviderDetailsPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

function NotFoundPage() {
  return (
    <div className="bg-[#FBF7F2] min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#E6DDD3] p-8 text-center space-y-4">
        <p className="text-xs font-semibold text-[#5B1E3F]">404</p>
        <h1 className="font-display text-3xl font-semibold text-[#1E191B]">Page Not Found</h1>
        <p className="text-sm text-[#5D5358]">
          The page you’re looking for isn’t here. Let’s take you back to planning your occasion.
        </p>
        <Link
          to="/"
          className="inline-flex px-5 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-[#FBF7F2] text-[#1E191B]">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#5B1E3F] focus:text-white focus:rounded-lg"
          >
            Skip to main content
          </a>
          <Navbar />
          <main id="main-content" className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/occasions/:occasionSlug" element={<OccasionVenuesPage />} />
              <Route path="/occasions" element={<Navigate to="/explore-services?mode=places" replace />} />
              <Route path="/explore-services" element={<ExploreServicesPage />} />
              <Route path="/find-venues" element={<Navigate to="/explore-services" replace />} />
              <Route path="/venues/:slug" element={<Navigate to="/explore-services" replace />} />
              <Route path="/providers/:slug" element={<ProviderDetailsPage />} />
              <Route path="/my-bookings" element={<MyBookingsPage />} />
              <Route path="/manager" element={<ManagerDashboardPage />} />
              <Route path="/plan-occasion" element={<OccasionPlannerPage />} />
              <Route path="/become-a-partner" element={<BecomePartnerPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/privacy" element={<LegalPage type="privacy" />} />
              <Route path="/terms" element={<LegalPage type="terms" />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
          <ToastContainer />
        </div>
      </BrowserRouter>
    </ToastProvider>
  );
}
