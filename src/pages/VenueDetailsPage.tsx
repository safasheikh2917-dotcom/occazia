import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, MessageSquare, Users } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { getSimilarVenues, getVenueBySlug } from '../lib/api';
import { formatPkr } from '../lib/utils';
import { Venue } from '../types';
import { BookingRequestCard } from '../components/BookingRequestCard';
import { GalleryLightbox } from '../components/GalleryLightbox';
import { InquiryModal } from '../components/InquiryModal';
import { VenueCard } from '../components/VenueCard';

export function VenueDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const [venue, setVenue] = useState<Venue | null>(null);
  const [similarVenues, setSimilarVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  usePageMeta({
    title: venue ? `${venue.name} — ${venue.venueType}` : 'Venue Details',
    description:
      venue?.description ||
      'View capacity, facilities, pricing, and send a booking request on Occazia.pk.',
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    if (!slug) {
      setLoading(false);
      return;
    }

    getVenueBySlug(slug)
      .then(async (found) => {
        if (!active) return;
        setVenue(found);
        if (found) {
          const sims = await getSimilarVenues(found, 3);
          if (active) setSimilarVenues(sims);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="bg-[#FBF7F2] min-h-screen py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 animate-pulse">
          <div className="h-6 w-40 bg-[#EFE7DD] rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              <div className="aspect-[16/10] bg-[#EFE7DD] rounded-2xl" />
              <div className="h-8 w-2/3 bg-[#EFE7DD] rounded" />
              <div className="h-24 w-full bg-[#EFE7DD] rounded" />
            </div>
            <div className="lg:col-span-5">
              <div className="h-[520px] bg-[#EFE7DD] rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!venue) {
    return (
      <div className="bg-[#FBF7F2] min-h-screen py-20 px-4">
        <div className="max-w-xl mx-auto bg-white rounded-2xl border border-[#E6DDD3] p-10 text-center space-y-4">
          <h1 className="font-display text-3xl font-semibold text-[#1E191B]">Venue Not Found</h1>
          <p className="text-sm text-[#5D5358]">
            This venue listing may have moved or is no longer active.
          </p>
          <Link
            to="/find-venues"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Find Venues
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FBF7F2] min-h-screen py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5D5358]">
          <Link to="/" className="hover:text-[#5B1E3F]">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/find-venues" className="hover:text-[#5B1E3F]">Find Venues</Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#1E191B] font-medium truncate">{venue.name}</span>
        </nav>

        {/* Main Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Content */}
          <div className="lg:col-span-7 space-y-8">
            <GalleryLightbox images={venue.images} title={venue.name} />

            {/* Header Info */}
            <div className="bg-white rounded-2xl border border-[#E6DDD3] p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5D5358]">
                    <span className="font-semibold text-[#5B1E3F]">{venue.venueType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      {venue.capacityMin}–{venue.capacityMax} Guests
                    </span>
                  </div>
                  <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E191B]">
                    {venue.name}
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={() => setInquiryOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#5B1E3F] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  Send Inquiry
                </button>
              </div>

              <p className="text-sm sm:text-base text-[#5D5358] leading-relaxed">{venue.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E6DDD3]">
                <div>
                  <span className="text-xs text-[#5D5358] block">Price Range</span>
                  <span className="text-sm font-semibold text-[#1E191B] tabular-nums">
                    {formatPkr(venue.priceMinPkr)} – {formatPkr(venue.priceMaxPkr)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#5D5358] block">Guest Capacity</span>
                  <span className="text-sm font-semibold text-[#1E191B] tabular-nums">
                    {venue.capacityMin} – {venue.capacityMax} guests
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#5D5358] pt-2 border-t border-[#E6DDD3]">
                Sample listing for demonstration only. Contact placeholder: <span className="tabular-nums">{venue.contactPhone}</span>
              </p>
            </div>

            {/* Facilities & Suitable Events */}
            <div className="bg-white rounded-2xl border border-[#E6DDD3] p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1E191B] mb-4">
                  Venue Facilities
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {venue.facilities.map((fac) => (
                    <div key={fac} className="flex items-center gap-2.5 text-sm text-[#1E191B]">
                      <span className="w-5 h-5 rounded-md bg-[#5B1E3F]/10 text-[#5B1E3F] flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      <span>{fac}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-[#E6DDD3]">
                <h2 className="font-display text-xl font-semibold text-[#1E191B] mb-3">
                  Suitable Occasions
                </h2>
                <div className="flex flex-wrap gap-2">
                  {venue.eventTypes.map((ev) => (
                    <Link
                      key={ev}
                      to={`/find-venues?eventType=${encodeURIComponent(ev)}`}
                      className="px-3 py-1.5 text-xs font-medium bg-[#FBF7F2] hover:bg-[#F4EDE4] text-[#1E191B] border border-[#E6DDD3] rounded-lg transition-colors"
                    >
                      {ev}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Packages */}
            {venue.packages.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#E6DDD3] p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
                  Available Venue Packages
                </h2>
                <div className="space-y-4">
                  {venue.packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="p-5 rounded-xl bg-[#FBF7F2] border border-[#E6DDD3] space-y-2.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-sans text-base font-semibold text-[#1E191B]">
                          {pkg.name}
                        </h3>
                        <span className="text-base font-semibold text-[#5B1E3F] tabular-nums">
                          {formatPkr(pkg.pricePkr)}
                          {pkg.unit === 'per-guest' ? ' / guest' : ''}
                        </span>
                      </div>
                      <p className="text-sm text-[#5D5358]">{pkg.description}</p>
                      <ul className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#5D5358]">
                        {pkg.includes.map((inc) => (
                          <li key={inc} className="inline-flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#5B1E3F]" aria-hidden="true" />
                            {inc}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sticky Booking Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <BookingRequestCard
              targetType="venue"
              targetId={venue.id}
              targetSlug={venue.slug}
              targetName={venue.name}
              targetCategory={venue.venueType}
              availableEventTypes={venue.eventTypes}
              packages={venue.packages}
              basePricePkr={venue.priceMinPkr}
              capacityMin={venue.capacityMin}
              capacityMax={venue.capacityMax}
              onOpenInquiry={() => setInquiryOpen(true)}
            />
          </div>
        </div>

        {/* Similar Venues */}
        {similarVenues.length > 0 && (
          <section className="pt-8 border-t border-[#E6DDD3] space-y-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E191B]">
                  Similar Venues
                </h2>
                <p className="text-sm text-[#5D5358] mt-1">
                  Compare other farmhouses, resorts, and lawns before sending your request.
                </p>
              </div>
              <Link to="/find-venues" className="text-sm font-semibold text-[#5B1E3F] hover:underline whitespace-nowrap">
                View all venues
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarVenues.map((sim) => (
                <VenueCard key={sim.id} venue={sim} />
              ))}
            </div>
          </section>
        )}
      </div>

      <InquiryModal
        isOpen={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        targetType="venue"
        targetId={venue.id}
        targetName={venue.name}
        defaultEventType={venue.eventTypes[0]}
      />
    </div>
  );
}
