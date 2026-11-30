import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { getProviders } from '../lib/api';
import { BudgetTier, OccasionType, Provider, ServiceCategorySlug } from '../types';
import { InquiryModal } from '../components/InquiryModal';
import { ProviderCard } from '../components/ProviderCard';
import { SkeletonCard } from '../components/SkeletonCard';

const PLACE_SLUGS: ServiceCategorySlug[] = ['farmhouses-resorts', 'restaurants'];
const FOOD_SLUGS: ServiceCategorySlug[] = ['catering-food', 'restaurants'];

export function ExploreServicesPage() {
  usePageMeta({
    title: 'Explore Event Venues & Services',
    description:
      'Browse and compare event venues and optional supporting services on Occazia.pk.',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [catalogTick, setCatalogTick] = useState(0);

  const [inquiryTarget, setInquiryTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const query = searchParams.get('q') || '';
  const mode = (searchParams.get('mode') || 'all') as 'all' | 'services-only' | 'places';
  const ownFoodOnly = searchParams.get('ownFood') === 'true';
  const category = (searchParams.get('category') || 'all') as ServiceCategorySlug | 'all';
  const budget = (searchParams.get('budget') || 'all') as BudgetTier | 'all';
  const eventType = (searchParams.get('eventType') || 'all') as OccasionType | 'all';
  const sortBy = (searchParams.get('sort') || 'popular') as 'popular' | 'price-asc' | 'price-desc';

  useEffect(() => {
    const handleSync = () => {
      setCatalogTick((t) => t + 1);
    };
    window.addEventListener('occazia-store-updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('occazia-store-updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const isServicesOnlyMode = mode === 'services-only';
  const isPlacesOnlyMode = mode === 'places';

  const effectiveCategory = useMemo(() => {
    if (category === 'all') return 'all';
    if (isServicesOnlyMode && PLACE_SLUGS.includes(category)) return 'all';
    if (isPlacesOnlyMode && !PLACE_SLUGS.includes(category)) return 'all';
    return category;
  }, [category, isServicesOnlyMode, isPlacesOnlyMode]);

  const clearFilters = () => {
    if (isServicesOnlyMode) {
      setSearchParams({ mode: 'services-only' }, { replace: true });
    } else if (isPlacesOnlyMode) {
      setSearchParams({ mode: 'places' }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);

    getProviders({ query, category: effectiveCategory, budget, eventType, sortBy })
      .then((provRes) => {
        if (!active) return;
        let filtered = provRes;
        if (isServicesOnlyMode) {
          filtered = filtered.filter((p) => !PLACE_SLUGS.includes(p.categorySlug));
        } else if (isPlacesOnlyMode) {
          filtered = filtered.filter((p) => PLACE_SLUGS.includes(p.categorySlug));
        }
        if (ownFoodOnly && !isServicesOnlyMode) {
          filtered = filtered.filter((p) => !FOOD_SLUGS.includes(p.categorySlug));
        }
        setProviders(filtered);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    query,
    isServicesOnlyMode,
    isPlacesOnlyMode,
    ownFoodOnly,
    effectiveCategory,
    budget,
    eventType,
    sortBy,
    catalogTick,
  ]);

  return (
    <div className="bg-[#FBF7F2] min-h-screen py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Page Header */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#5B1E3F]">
            {isServicesOnlyMode
              ? 'Supporting Event Facilities'
              : isPlacesOnlyMode
              ? 'Private Event Venues'
              : 'Venues & Supporting Services'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E191B]">
            {isServicesOnlyMode
              ? 'Facilitate Your Event'
              : isPlacesOnlyMode
              ? 'Explore Event Venues'
              : 'Find Your Venue or Event Service'}
          </h1>
          <p className="text-sm sm:text-base text-[#5D5358] max-w-2xl">
            {isServicesOnlyMode
              ? 'Browse catering, decor, photography, rentals, entertainment, and event management services.'
              : isPlacesOnlyMode
              ? 'Farmhouses, resorts, and private dining venues ready for your gathering.'
              : 'Explore venues and supporting services for your gathering.'}
          </p>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <SkeletonCard key={idx} layout="grid" />
            ))}
          </div>
        ) : providers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E6DDD3] p-12 text-center space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
              No matching listings found
            </h2>
            <p className="text-sm text-[#5D5358] max-w-md mx-auto">
              No listings match the current selection.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Show All
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {providers.map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                layout="grid"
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
        defaultEventType={eventType !== 'all' ? eventType : 'Family Gatherings'}
      />
    </div>
  );
}
