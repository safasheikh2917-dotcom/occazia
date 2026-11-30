import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGrid, List, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import {
  BUDGET_RANGES,
  OCCASION_CATEGORIES,
  VENUE_FACILITIES,
} from '../data/categories';
import { usePageMeta } from '../hooks/usePageMeta';
import { getVenues } from '../lib/api';
import { BudgetTier, OccasionType, Venue } from '../types';
import { InquiryModal } from '../components/InquiryModal';
import { SkeletonCard } from '../components/SkeletonCard';
import { VenueCard } from '../components/VenueCard';

const CAPACITY_OPTIONS = [
  { value: '0', label: 'Any Guest Count' },
  { value: '50', label: '50+ Guests' },
  { value: '150', label: '150+ Guests' },
  { value: '300', label: '300+ Guests' },
  { value: '500', label: '500+ Guests' },
  { value: '800', label: '800+ Guests' },
];

export function FindVenuesPage() {
  usePageMeta({
    title: 'Find Event Venues',
    description:
      'Compare farmhouses, resorts, garden lawns, and dining venues by capacity, facilities, and price.',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [loading, setLoading] = useState(true);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [inquiryVenue, setInquiryVenue] = useState<Venue | null>(null);

  const query = searchParams.get('q') || '';
  const minCapacity = Number(searchParams.get('capacity') || '0');
  const budget = (searchParams.get('budget') || 'all') as BudgetTier | 'all';
  const eventType = (searchParams.get('eventType') || 'all') as OccasionType | 'all';
  const facility = searchParams.get('facility') || 'all';
  const sortBy = (searchParams.get('sort') || 'popular') as
    | 'popular'
    | 'price-asc'
    | 'price-desc'
    | 'capacity-desc';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === '0') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearchParams({}, { replace: true });
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    getVenues({ query, minCapacity, budget, eventType, facility, sortBy })
      .then((res) => {
        if (active) setVenues(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, minCapacity, budget, eventType, facility, sortBy]);

  const hasActiveFilters = Boolean(
    query || minCapacity > 0 || budget !== 'all' || eventType !== 'all' || facility !== 'all'
  );

  return (
    <div className="bg-[#FBF7F2] min-h-screen py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#5B1E3F]">Venue Finder</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E191B]">
            Find Venues & Event Spaces
          </h1>
          <p className="text-sm sm:text-base text-[#5D5358] max-w-2xl">
            Filter farmhouses, resorts, garden lawns, and dining venues by capacity, facilities, and budget.
          </p>
        </div>

        {/* Venue Filter Panel */}
        <div className="bg-white rounded-2xl border border-[#E6DDD3] p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2 relative">
              <Search className="w-4 h-4 text-[#5D5358] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => updateParam('q', e.target.value)}
                placeholder="Search venue name..."
                aria-label="Search venues"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
              />
            </div>

            <div>
              <label htmlFor="vf-capacity" className="sr-only">Minimum Capacity</label>
              <select
                id="vf-capacity"
                value={String(minCapacity)}
                onChange={(e) => updateParam('capacity', e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
              >
                {CAPACITY_OPTIONS.map((cap) => (
                  <option key={cap.value} value={cap.value}>
                    {cap.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="vf-budget" className="sr-only">Budget Range</label>
              <select
                id="vf-budget"
                value={budget}
                onChange={(e) => updateParam('budget', e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
              >
                {BUDGET_RANGES.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="vf-event" className="sr-only">Occasion Type</label>
              <select
                id="vf-event"
                value={eventType}
                onChange={(e) => updateParam('eventType', e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
              >
                <option value="all">All Event Types</option>
                {OCCASION_CATEGORIES.map((o) => (
                  <option key={o.id} value={o.title}>
                    {o.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Facilities Quick Filter Row */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-medium text-[#5D5358] whitespace-nowrap shrink-0">
              Facility:
            </span>
            <button
              type="button"
              onClick={() => updateParam('facility', 'all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                facility === 'all'
                  ? 'bg-[#5B1E3F] text-[#FBF7F2] border-[#5B1E3F]'
                  : 'bg-[#FBF7F2] text-[#5D5358] border-[#E6DDD3] hover:text-[#1E191B]'
              }`}
            >
              Any
            </button>
            {VENUE_FACILITIES.map((fac) => (
              <button
                key={fac}
                type="button"
                onClick={() => updateParam('facility', facility === fac ? 'all' : fac)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  facility === fac
                    ? 'bg-[#5B1E3F] text-[#FBF7F2] border-[#5B1E3F]'
                    : 'bg-[#FBF7F2] text-[#5D5358] border-[#E6DDD3] hover:text-[#1E191B]'
                }`}
              >
                {fac}
              </button>
            ))}
          </div>

          {/* Toolbar */}
          <div className="pt-3 border-t border-[#E6DDD3] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-sm text-[#5D5358]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#1E191B] tabular-nums">
                <SlidersHorizontal className="w-4 h-4 text-[#5B1E3F]" aria-hidden="true" />
                {loading ? 'Loading venues...' : `${venues.length} venues available`}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#5B1E3F] hover:underline"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Clear filters
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="vf-sort" className="text-xs text-[#5D5358] whitespace-nowrap">
                  Sort by:
                </label>
                <select
                  id="vf-sort"
                  value={sortBy}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  className="px-3 py-1.5 text-xs font-medium bg-[#FBF7F2] border border-[#E6DDD3] rounded-lg focus:outline-none focus:border-[#5B1E3F]"
                >
                  <option value="popular">Most Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="capacity-desc">Capacity: Largest First</option>
                </select>
              </div>

              <div className="flex items-center p-1 bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl" role="group" aria-label="View layout">
                <button
                  type="button"
                  onClick={() => setLayout('grid')}
                  aria-label="Grid view"
                  aria-pressed={layout === 'grid'}
                  className={`p-1.5 rounded-lg transition-colors ${
                    layout === 'grid' ? 'bg-white text-[#5B1E3F] shadow-xs' : 'text-[#5D5358] hover:text-[#1E191B]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLayout('list')}
                  aria-label="List view"
                  aria-pressed={layout === 'list'}
                  className={`p-1.5 rounded-lg transition-colors ${
                    layout === 'list' ? 'bg-white text-[#5B1E3F] shadow-xs' : 'text-[#5D5358] hover:text-[#1E191B]'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Venue Cards */}
        {loading ? (
          <div className={layout === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} layout={layout} />
            ))}
          </div>
        ) : venues.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E6DDD3] p-12 text-center space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
              No venues match those filters
            </h2>
            <p className="text-sm text-[#5D5358] max-w-md mx-auto">
              Try reducing the minimum guest capacity or removing a facility filter to see more venues.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Show All Venues
            </button>
          </div>
        ) : (
          <div className={layout === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {venues.map((v) => (
              <VenueCard
                key={v.id}
                venue={v}
                layout={layout}
                onQuickInquiry={(selected) => setInquiryVenue(selected)}
              />
            ))}
          </div>
        )}
      </div>

      <InquiryModal
        isOpen={Boolean(inquiryVenue)}
        onClose={() => setInquiryVenue(null)}
        targetType="venue"
        targetId={inquiryVenue?.id || ''}
        targetName={inquiryVenue?.name || ''}
        defaultEventType={eventType !== 'all' ? eventType : 'Family Gatherings'}
      />
    </div>
  );
}
