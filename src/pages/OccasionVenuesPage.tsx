import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Search, Utensils } from 'lucide-react';
import { OCCASION_CATEGORIES } from '../data/categories';
import { usePageMeta } from '../hooks/usePageMeta';
import { getAllProvidersMerged } from '../lib/api';
import { Provider, ServiceCategorySlug } from '../types';
import { InquiryModal } from '../components/InquiryModal';
import { ProviderCard } from '../components/ProviderCard';

const VENUE_SLUGS: ServiceCategorySlug[] = ['farmhouses-resorts', 'restaurants'];

export function OccasionVenuesPage() {
  const { occasionSlug } = useParams<{ occasionSlug: string }>();

  const occasion = useMemo(
    () => OCCASION_CATEGORIES.find((occ) => occ.id === occasionSlug),
    [occasionSlug]
  );

  usePageMeta({
    title: occasion
      ? `${occasion.title} Venues — Occazia.pk`
      : 'Occasion Venues — Occazia.pk',
    description: occasion
      ? `Browse venues suited for ${occasion.title} on Occazia.pk.`
      : 'Browse occasion-specific event venues on Occazia.pk.',
  });

  const [allProviders, setAllProviders] = useState<Provider[]>(() =>
    getAllProvidersMerged(false)
  );
  const [query, setQuery] = useState('');
  const [ownFoodOnly, setOwnFoodOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc'>('popular');
  const [inquiryTarget, setInquiryTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

  useEffect(() => {
    const syncCatalog = () => setAllProviders(getAllProvidersMerged(false));
    window.addEventListener('occazia-store-updated', syncCatalog);
    window.addEventListener('storage', syncCatalog);
    return () => {
      window.removeEventListener('occazia-store-updated', syncCatalog);
      window.removeEventListener('storage', syncCatalog);
    };
  }, []);

  useEffect(() => {
    setQuery('');
    setOwnFoodOnly(false);
    setSortBy('popular');
  }, [occasionSlug]);

  const matchingVenues = useMemo(() => {
    if (!occasion) return [];
    const base = allProviders.filter(
      (p) =>
        VENUE_SLUGS.includes(p.categorySlug) &&
        p.eventTypes.includes(occasion.title)
    );

    const q = query.trim().toLowerCase();
    const filtered = base.filter((v) => {
      if (ownFoodOnly && !v.allowsOwnFood) return false;
      if (
        q &&
        !`${v.name} ${v.description} ${v.servicesOffered.join(' ')}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-asc') return a.startingPricePkr - b.startingPricePkr;
      if (sortBy === 'price-desc') return b.startingPricePkr - a.startingPricePkr;
      return b.popularityScore - a.popularityScore;
    });
  }, [allProviders, occasion, query, ownFoodOnly, sortBy]);

  if (!occasion) {
    return (
      <div className="bg-[#FBF7F2] min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#E6DDD3] p-8 text-center space-y-4">
          <h1 className="font-display text-3xl font-semibold text-[#1E191B]">
            Occasion Not Found
          </h1>
          <p className="text-sm text-[#5D5358]">
            Choose an occasion category from the home page to explore matching venues.
          </p>
          <Link
            to="/"
            className="inline-flex px-5 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
          >
            Back to Occasions
          </Link>
        </div>
      </div>
    );
  }

  const hasFilters = Boolean(query.trim() || ownFoodOnly || sortBy !== 'popular');

  return (
    <div className="bg-[#FBF7F2] min-h-screen py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B1E3F] hover:text-[#43142E]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            All Occasions
          </Link>

          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E191B]">
              {occasion.title} Venues
            </h1>
            <p className="text-sm sm:text-base text-[#5D5358] max-w-2xl">
              {occasion.subtitle}
            </p>
          </div>
        </div>

        {/* Occasion Switcher */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {OCCASION_CATEGORIES.map((occ) => (
            <Link
              key={occ.id}
              to={`/occasions/${occ.id}`}
              className={`px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                occ.id === occasion.id
                  ? 'bg-[#5B1E3F] text-[#FBF7F2] border-[#5B1E3F]'
                  : 'bg-white text-[#5D5358] border-[#E6DDD3] hover:text-[#1E191B]'
              }`}
            >
              {occ.title}
            </Link>
          ))}
        </div>

        {/* Filter & Sort Bar */}
        <div className="bg-white rounded-2xl border border-[#E6DDD3] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#5D5358] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${occasion.title.toLowerCase()} venues...`}
              aria-label={`Search ${occasion.title} venues`}
              className="w-full pl-10 pr-3.5 py-2 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setOwnFoodOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors ${
                ownFoodOnly
                  ? 'bg-[#2E6F40] text-white border-[#2E6F40]'
                  : 'bg-[#FBF7F2] text-[#5D5358] border-[#E6DDD3] hover:text-[#1E191B]'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" aria-hidden="true" />
              Own Food Welcome
            </button>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'popular' | 'price-asc' | 'price-desc')
              }
              aria-label="Sort venues"
              className="px-3 py-2 text-xs font-medium bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
            >
              <option value="popular">Most Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            <span className="text-xs font-medium text-[#5D5358] tabular-nums pl-1">
              {matchingVenues.length}{' '}
              {matchingVenues.length === 1 ? 'venue' : 'venues'}
            </span>
          </div>
        </div>

        {/* Venue Cards */}
        {matchingVenues.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E6DDD3] p-12 text-center space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
              No matching {occasion.title.toLowerCase()} venues
            </h2>
            <p className="text-sm text-[#5D5358] max-w-md mx-auto">
              Try clearing your search or turning off the own-food filter to view all venues for this occasion.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setOwnFoodOnly(false);
                  setSortBy('popular');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {matchingVenues.map((venue) => (
              <ProviderCard
                key={venue.id}
                provider={venue}
                onQuickInquiry={(p) => setInquiryTarget({ id: p.id, name: p.name })}
              />
            ))}
          </div>
        )}
      </div>

      <InquiryModal
        isOpen={Boolean(inquiryTarget)}
        onClose={() => setInquiryTarget(null)}
        targetType="provider"
        targetId={inquiryTarget?.id || ''}
        targetName={inquiryTarget?.name || ''}
        defaultEventType={occasion.title}
      />
    </div>
  );
}
