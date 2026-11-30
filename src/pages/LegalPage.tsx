import React from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const isPrivacy = type === 'privacy';

  usePageMeta({
    title: isPrivacy ? 'Privacy Policy' : 'Terms & Conditions',
    description: isPrivacy
      ? 'Occazia.pk privacy policy and local-device data storage notice for our MVP demonstration.'
      : 'Occazia.pk terms and conditions for request-based event bookings and sample listings.',
  });

  return (
    <div className="bg-[#FBF7F2] min-h-screen py-12 lg:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-[#E6DDD3] p-7 sm:p-10 space-y-6">
          <div className="space-y-2 border-b border-[#E6DDD3] pb-5">
            <p className="text-xs font-medium text-[#5B1E3F]">Occazia.pk Legal Information</p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E191B]">
              {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
            </h1>
            <p className="text-xs text-[#5D5358]">Effective Date: November 2026 · MVP Demonstration</p>
          </div>

          {isPrivacy ? (
            <div className="space-y-4 text-sm text-[#5D5358] leading-relaxed">
              <p>
                Occazia.pk is committed to respecting your privacy while helping you plan and book events.
              </p>
              <h2 className="font-display text-xl font-semibold text-[#1E191B] pt-2">
                1. Demonstration Data & Local Storage
              </h2>
              <p>
                In this MVP release, booking requests, direct inquiries, occasion planner submissions, and partner applications are stored solely in your browser’s local storage (<code className="text-xs bg-[#FBF7F2] px-1.5 py-0.5 rounded">localStorage</code>) on your device. No personal information is transmitted to external servers or payment processors.
              </p>
              <h2 className="font-display text-xl font-semibold text-[#1E191B] pt-2">
                2. Sample Listings Notice
              </h2>
              <p>
                All venue names, service providers, prices, and phone numbers shown on Occazia.pk in this preview are clearly fictional sample listings created for demonstration purposes only.
              </p>
              <h2 className="font-display text-xl font-semibold text-[#1E191B] pt-2">
                3. Contact Us
              </h2>
              <p>
                For questions about privacy or upcoming verified partner onboarding, reach us at{' '}
                <a href="mailto:hello@occazia.pk" className="text-[#5B1E3F] font-medium hover:underline">
                  hello@occazia.pk
                </a>.
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-sm text-[#5D5358] leading-relaxed">
              <p>
                By browsing or submitting a booking request on Occazia.pk, you agree to the following terms governing our event discovery and request-based booking platform.
              </p>
              <h2 className="font-display text-xl font-semibold text-[#1E191B] pt-2">
                1. Booking Requests vs. Confirmed Reservations
              </h2>
              <p>
                Submitting a form through Occazia.pk creates a <strong className="text-[#1E191B]">Booking Request</strong>, not a confirmed or paid reservation. All price estimates are indicative; final pricing, date availability, and service deliverables are confirmed directly between you and the provider.
              </p>
              <h2 className="font-display text-xl font-semibold text-[#1E191B] pt-2">
                2. No Online Payments
              </h2>
              <p>
                Occazia.pk does not collect deposits or process online payments in this MVP. Any financial arrangements are handled offline once the provider confirms your date.
              </p>
              <h2 className="font-display text-xl font-semibold text-[#1E191B] pt-2">
                3. Sample Listings Disclaimer
              </h2>
              <p>
                Listings displayed in this version represent sample data for demonstration purposes and do not constitute verified commercial endorsements.
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-[#E6DDD3]">
            <Link
              to="/"
              className="text-sm font-semibold text-[#5B1E3F] hover:underline"
            >
              Return to Occazia.pk Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
