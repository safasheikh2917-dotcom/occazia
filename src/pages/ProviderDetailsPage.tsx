import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, MessageSquare } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { getProviderBySlug, getSimilarProviders } from '../lib/api';
import { formatPkr } from '../lib/utils';
import { Provider } from '../types';
import { BookingRequestCard } from '../components/BookingRequestCard';
import { FacilitySymbol } from '../components/CategoryIcon';
import { GalleryLightbox } from '../components/GalleryLightbox';
import { InquiryModal } from '../components/InquiryModal';
import { ProviderCard } from '../components/ProviderCard';

export function ProviderDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const [provider, setProvider] = useState<Provider | null>(null);
  const [similarProviders, setSimilarProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  usePageMeta({
    title: provider ? `${provider.name} — ${provider.categoryName}` : 'Service Provider Details',
    description:
      provider?.description ||
      'Explore packages, pricing, and request a booking on Occazia.pk.',
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    if (!slug) {
      setLoading(false);
      return;
    }

    getProviderBySlug(slug)
      .then(async (found) => {
        if (!active) return;
        setProvider(found);
        if (found) {
          const sims = await getSimilarProviders(found, 3);
          if (active) setSimilarProviders(sims);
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

  if (!provider) {
    return (
      <div className="bg-[#FBF7F2] min-h-screen py-20 px-4">
        <div className="max-w-xl mx-auto bg-white rounded-2xl border border-[#E6DDD3] p-10 text-center space-y-4">
          <h1 className="font-display text-3xl font-semibold text-[#1E191B]">Provider Not Found</h1>
          <p className="text-sm text-[#5D5358]">
            We could not find this service provider listing.
          </p>
          <Link
            to="/explore-services"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Explore Services
          </Link>
        </div>
      </div>
    );
  }

  const isVenue =
    provider.categorySlug === 'farmhouses-resorts' || provider.categorySlug === 'restaurants';

  return (
    <div className="bg-[#FBF7F2] min-h-screen py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5D5358]">
          <Link to="/" className="hover:text-[#5B1E3F]">Home</Link>
          <span aria-hidden="true">/</span>
          <Link
            to={isVenue ? '/explore-services?mode=places' : '/explore-services?mode=services-only'}
            className="hover:text-[#5B1E3F]"
          >
            {isVenue ? 'Venues' : 'Supporting Services'}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={`/explore-services?mode=${isVenue ? 'places' : 'services-only'}&category=${provider.categorySlug}`}
            className="hover:text-[#5B1E3F]"
          >
            {provider.categoryName}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#1E191B] font-medium truncate">{provider.name}</span>
        </nav>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-7 space-y-8">
            {isVenue && <GalleryLightbox images={provider.images} title={provider.name} />}

            {/* Provider / Facility Header */}
            <div className="bg-white rounded-2xl border border-[#E6DDD3] p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  {!isVenue && (
                    <div className="w-14 h-14 rounded-2xl bg-[#FBF7F2] border border-[#E6DDD3] text-[#5B1E3F] flex items-center justify-center shrink-0">
                      <FacilitySymbol
                        categorySlug={provider.categorySlug}
                        providerSlug={provider.slug}
                        className="w-7 h-7"
                      />
                    </div>
                  )}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5D5358]">
                      <span className="font-semibold text-[#5B1E3F]">{provider.categoryName}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {isVenue ? 'Private Event Venue' : 'Supporting Event Facility'}
                      </span>
                    </div>
                    <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E191B]">
                      {provider.name}
                    </h1>
                  </div>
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

              <p className="text-sm sm:text-base text-[#5D5358] leading-relaxed">{provider.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E6DDD3]">
                <div>
                  <span className="text-xs text-[#5D5358] block">Starting Price</span>
                  <span className="text-base font-semibold text-[#1E191B] tabular-nums">
                    {formatPkr(provider.startingPricePkr)}{' '}
                    <span className="text-xs font-normal text-[#5D5358]">{provider.priceUnitLabel}</span>
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#5D5358] block">Booking Type</span>
                  <span className="text-sm font-medium text-[#1E191B]">
                    {provider.categorySlug === 'farmhouses-resorts' || provider.categorySlug === 'restaurants'
                      ? 'Private Venue Space'
                      : 'Supporting Event Service'}
                  </span>
                </div>
                {provider.allowsOwnFood && (
                  <div className="sm:col-span-2 pt-3 border-t border-[#E6DDD3]/70">
                    <span className="text-xs text-[#5D5358] block">Food Arrangement Policy</span>
                    <span className="text-sm font-medium text-[#2E6F40]">
                      Own food & outside catering welcome (bring home-cooked meals or your own caterer)
                    </span>
                  </div>
                )}
              </div>

            </div>

            {/* Services Offered */}
            <div className="bg-white rounded-2xl border border-[#E6DDD3] p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1E191B] mb-4">
                  Services Offered
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {provider.servicesOffered.map((srv) => (
                    <div key={srv} className="flex items-center gap-2.5 text-sm text-[#1E191B]">
                      <span className="w-5 h-5 rounded-md bg-[#5B1E3F]/10 text-[#5B1E3F] flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      <span>{srv}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-[#E6DDD3]">
                <h2 className="font-display text-xl font-semibold text-[#1E191B] mb-3">
                  Occasions Covered
                </h2>
                <div className="flex flex-wrap gap-2">
                  {provider.eventTypes.map((ev) => (
                    <Link
                      key={ev}
                      to={`/explore-services?eventType=${encodeURIComponent(ev)}`}
                      className="px-3 py-1.5 text-xs font-medium bg-[#FBF7F2] hover:bg-[#F4EDE4] text-[#1E191B] border border-[#E6DDD3] rounded-lg transition-colors"
                    >
                      {ev}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Packages */}
            {provider.packages.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#E6DDD3] p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
                  Packages & Pricing
                </h2>
                <div className="space-y-4">
                  {provider.packages.map((pkg) => (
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
                          {pkg.unit === 'per-guest'
                            ? ' / guest'
                            : pkg.unit === 'per-day'
                            ? ' / day'
                            : ''}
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

          {/* Sticky Booking Request Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <BookingRequestCard
              targetType="provider"
              targetId={provider.id}
              targetSlug={provider.slug}
              targetName={provider.name}
              targetCategory={provider.categoryName}
              availableEventTypes={provider.eventTypes}
              packages={provider.packages}
              basePricePkr={provider.startingPricePkr}
              allowsOwnFood={provider.allowsOwnFood}
              onOpenInquiry={() => setInquiryOpen(true)}
            />
          </div>
        </div>

        {/* Similar Providers */}
        {similarProviders.length > 0 && (
          <section className="pt-8 border-t border-[#E6DDD3] space-y-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E191B]">
                  More Venues & Services
                </h2>
                <p className="text-sm text-[#5D5358] mt-1">
                  Explore complementary venues and supporting services for your occasion.
                </p>
              </div>
              <Link
                to={`/explore-services?mode=${isVenue ? 'places' : 'services-only'}&category=${provider.categorySlug}`}
                className="text-sm font-semibold text-[#5B1E3F] hover:underline whitespace-nowrap"
              >
                Browse category
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarProviders.map((sim) => (
                <ProviderCard key={sim.id} provider={sim} />
              ))}
            </div>
          </section>
        )}
      </div>

      <InquiryModal
        isOpen={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        targetType="provider"
        targetId={provider.id}
        targetName={provider.name}
        defaultEventType={provider.eventTypes[0]}
      />
    </div>
  );
}
