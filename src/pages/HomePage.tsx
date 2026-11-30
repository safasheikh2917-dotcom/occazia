import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { MEDIA_ASSETS, OCCASION_CATEGORIES } from '../data/categories';
import { usePageMeta } from '../hooks/usePageMeta';
import { getAllProvidersMerged } from '../lib/api';
import { OccasionType, Provider, ServiceCategorySlug } from '../types';
import { MediaImage } from '../components/MediaImage';

const VENUE_SLUGS: ServiceCategorySlug[] = ['farmhouses-resorts', 'restaurants'];

export function HomePage() {
  usePageMeta({
    title: 'Occazia.pk — Book Event Venues & Services',
    description:
      'Discover and book private event venues with optional catering, decor, photography, and event support on Occazia.pk.',
  });

  const [allProviders, setAllProviders] = useState<Provider[]>(() => getAllProvidersMerged(false));

  useEffect(() => {
    const syncCatalog = () => {
      setAllProviders(getAllProvidersMerged(false));
    };
    window.addEventListener('occazia-store-updated', syncCatalog);
    window.addEventListener('storage', syncCatalog);
    return () => {
      window.removeEventListener('occazia-store-updated', syncCatalog);
      window.removeEventListener('storage', syncCatalog);
    };
  }, []);

  const allVenues = useMemo(
    () => allProviders.filter((p) => VENUE_SLUGS.includes(p.categorySlug)),
    [allProviders]
  );

  const gatheringCounts = useMemo(() => {
    const map = new Map<OccasionType, number>();
    for (const occ of OCCASION_CATEGORIES) {
      map.set(
        occ.title,
        allVenues.filter((v) => v.eventTypes.includes(occ.title)).length
      );
    }
    return map;
  }, [allVenues]);

  return (
    <div>
      {/* FULL-BLEED BACKGROUND HERO SECTION */}
      <section className="relative min-h-[540px] lg:min-h-[610px] flex items-center py-14 lg:py-20 overflow-hidden bg-[#190A12]">
        <img
          src={MEDIA_ASSETS.heroBackdrop}
          alt="Sunlit private garden farmhouse lawn and stone pavilion arranged for an outdoor family gathering"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#160810]/88 via-[#160810]/68 to-[#160810]/35"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#160810]/65 via-transparent to-[#160810]/25"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <div className="space-y-4">
              <h1
                className="font-display font-semibold text-[#FBF7F2] leading-[1.08] tracking-tight"
                style={{ fontSize: 'clamp(2.5rem, 4.5vw, 4rem)', textWrap: 'balance' }}
              >
                Every Occasion, Sorted.
              </h1>
              <p className="text-base sm:text-xl text-[#F2EAE2] leading-relaxed max-w-xl">
                Find the right place for picnics, parties, conferences, dawats, family gatherings, and girls gatherings—and easily add catering, decor, or photography when needed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* OCCASION CATEGORIES — CLICK GATHERING TO VIEW VENUES & PRICES + TOTAL */}
      <section className="py-16 lg:py-20 bg-[#FBF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E191B]">
              Venues for Every Occasion
            </h2>
            <p className="text-sm sm:text-base text-[#5D5358] mt-2 max-w-2xl">
              Select a gathering to view matching venues and plan your event.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {OCCASION_CATEGORIES.map((occ) => {
              const count = gatheringCounts.get(occ.title) || 0;
              return (
                <Link
                  key={occ.id}
                  to={`/occasions/${occ.id}`}
                  className="group relative rounded-2xl overflow-hidden border border-[#E6DDD3] bg-[#23101B] aspect-[4/3]"
                >
                  <MediaImage
                    src={occ.image}
                    alt={occ.imageAlt}
                    fallbackTitle={occ.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-[#FBF7F2] space-y-1">
                    <h3 className="font-display text-lg font-semibold leading-snug group-hover:text-[#F28B6B] transition-colors">
                      {occ.title}
                    </h3>
                    <p className="text-xs text-[#E8DFD6] line-clamp-1">{occ.subtitle}</p>
                    <p className="pt-1 text-[11px] font-medium text-[#F28B6B] flex items-center justify-between gap-2 tabular-nums">
                      <span>{count > 0 ? `${count} venues` : 'Explore venues'}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform shrink-0" aria-hidden="true" />
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

    </div>
  );
}
