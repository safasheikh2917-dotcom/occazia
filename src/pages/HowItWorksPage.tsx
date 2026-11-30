import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck2, Compass, Download, GitCompare, PartyPopper } from 'lucide-react';
import { MEDIA_ASSETS } from '../data/categories';
import { usePageMeta } from '../hooks/usePageMeta';

const CUSTOMER_STEPS = [
  {
    step: '01',
    title: 'Pick Your Venue',
    description:
      'Browse curated farmhouses, resorts, and private dining venues matched to your gathering.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Add Optional Services',
    description:
      'Include catering, decor, photography, or rentals—or bring your own food where welcome.',
    icon: GitCompare,
  },
  {
    step: '03',
    title: 'Submit in One Quick Step',
    description:
      'Pick your date, time slot, guest count, and preferred payment method right on the booking card.',
    icon: CalendarCheck2,
  },
  {
    step: '04',
    title: 'Manager Confirms & Done',
    description:
      'Our manager reviews your request, confirms availability directly, and marks your event Done once arranged.',
    icon: PartyPopper,
  },
];

export function HowItWorksPage() {
  usePageMeta({
    title: 'How Occazia.pk Works',
    description:
      'Learn how Occazia.pk simplifies event venue booking with optional supporting services and request-based confirmation.',
  });

  return (
    <div className="bg-[#FBF7F2] min-h-screen py-12 lg:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-medium text-[#5B1E3F]">Simple Request-Based Booking</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#1E191B] leading-tight">
            How Occazia.pk Works
          </h1>
          <p className="text-base text-[#5D5358] leading-relaxed">
            Compare venues, add optional services if needed, and send a booking request in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CUSTOMER_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white rounded-2xl border border-[#E6DDD3] p-6 sm:p-7 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-semibold text-[#F28B6B] tabular-nums">
                    {item.step}.
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-[#FBF7F2] border border-[#E6DDD3] text-[#5B1E3F] flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#1E191B]">{item.title}</h2>
                <p className="text-sm text-[#5D5358] leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl border border-[#E6DDD3] p-7 sm:p-9 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
            Why Request-Based Booking With Cash, EasyPaisa & JazzCash?
          </h2>
          <p className="text-sm sm:text-base text-[#5D5358] leading-relaxed">
            Every gathering has unique guest counts, timing, and food preferences. Submitting a <strong className="text-[#1E191B]">Booking Request</strong> reserves your preferences with a clear reference number (`OCZ-2026-XXXX`) so the manager can confirm availability and settle via Cash, EasyPaisa, or JazzCash directly with you.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/explore-services?mode=places"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
            >
              Browse Venues
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/plan-occasion"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#1E191B] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors"
            >
              Plan Your Event
            </Link>
          </div>
        </div>

        {/* Brand Identity & High-Resolution Logo */}
        <div className="bg-white rounded-2xl border border-[#E6DDD3] p-7 sm:p-9 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 flex justify-center">
            <div className="w-60 h-60 rounded-2xl overflow-hidden border border-[#E6DDD3] bg-[#FBF7F2]">
              <img
                src={MEDIA_ASSETS.brandLogo}
                alt="Occazia — Where every occasion finds its place"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
          <div className="md:col-span-7 space-y-3">
            <p className="text-xs font-semibold text-[#5B1E3F]">Occazia Brand Identity</p>
            <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
              Where every occasion finds its place
            </h2>
            <p className="text-sm text-[#5D5358] leading-relaxed">
              Our emblem unites the letter O with a venue location pin, a golden celebration sparkle, and a warm metallic orbit—crafted for web, app icons, social profiles, and print.
            </p>
            <div className="pt-2">
              <a
                href={MEDIA_ASSETS.brandLogo}
                download="occazia-brand-logo.jpg"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download High-Res Logo
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
