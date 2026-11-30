import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Utensils } from 'lucide-react';
import { Provider } from '../types';
import { formatCompactPkr } from '../lib/utils';
import { FacilitySymbol } from './CategoryIcon';
import { MediaImage } from './MediaImage';

interface ProviderCardProps {
  provider: Provider;
  layout?: 'grid' | 'list';
  onQuickInquiry?: (provider: Provider) => void;
}

export function ProviderCard({ provider, layout = 'grid', onQuickInquiry }: ProviderCardProps) {
  const detailPath = `/providers/${provider.slug}`;
  const isVenue =
    provider.categorySlug === 'farmhouses-resorts' || provider.categorySlug === 'restaurants';

  if (layout === 'list') {
    return (
      <article className="bg-white rounded-2xl border border-[#E6DDD3] overflow-hidden hover:shadow-md transition-all duration-200 flex flex-col md:flex-row">
        {isVenue ? (
          <Link
            to={detailPath}
            className="md:w-72 lg:w-80 aspect-[4/3] md:aspect-auto shrink-0 overflow-hidden bg-[#F4EDE4]"
          >
            <MediaImage
              src={provider.images[0]?.url}
              alt={provider.images[0]?.alt || provider.name}
              fallbackTitle={provider.name}
              className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
            />
          </Link>
        ) : (
          <Link
            to={detailPath}
            aria-label={provider.name}
            className="md:w-36 shrink-0 bg-[#FBF7F2] border-b md:border-b-0 md:border-r border-[#E6DDD3] flex items-center justify-center p-6 text-[#5B1E3F] hover:bg-[#F4EDE4]/70 transition-colors"
          >
            <div className="w-14 h-14 rounded-2xl bg-white border border-[#E6DDD3] flex items-center justify-center shadow-xs">
              <FacilitySymbol
                categorySlug={provider.categorySlug}
                providerSlug={provider.slug}
                className="w-7 h-7"
              />
            </div>
          </Link>
        )}

        <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5D5358]">
              <span className="font-semibold text-[#5B1E3F]">{provider.categoryName}</span>
              {provider.allowsOwnFood && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#2E6F40]">
                    <Utensils className="w-3 h-3" aria-hidden="true" />
                    Own Food Welcome
                  </span>
                </>
              )}
            </div>

            <Link to={detailPath} className="block group">
              <h3 className="font-display text-xl font-semibold text-[#1E191B] group-hover:text-[#5B1E3F] transition-colors">
                {provider.name}
              </h3>
            </Link>

            <p className="text-sm text-[#5D5358] line-clamp-2 leading-relaxed">
              {provider.description}
            </p>

            <div className="pt-1 flex flex-wrap gap-1.5">
              {provider.eventTypes.slice(0, 3).map((ev) => (
                <span
                  key={ev}
                  className="text-xs px-2.5 py-0.5 rounded-md bg-[#FBF7F2] text-[#5D5358] border border-[#E6DDD3]"
                >
                  {ev}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E6DDD3] flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs text-[#5D5358] block">Starting From</span>
              <span className="text-base font-semibold text-[#1E191B] tabular-nums">
                {formatCompactPkr(provider.startingPricePkr)}{' '}
                <span className="text-xs font-normal text-[#5D5358]">
                  {provider.priceUnitLabel}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {onQuickInquiry && (
                <button
                  type="button"
                  onClick={() => onQuickInquiry(provider)}
                  className="px-3.5 py-2 text-sm font-medium text-[#5B1E3F] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  Quick Inquiry
                </button>
              )}
              <Link
                to={`${detailPath}#request-booking`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                {isVenue ? 'Book Venue' : 'Book Service'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-white rounded-2xl border border-[#E6DDD3] overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 flex flex-col">
      {isVenue && (
        <Link to={detailPath} className="aspect-[4/3] overflow-hidden bg-[#F4EDE4] block">
          <MediaImage
            src={provider.images[0]?.url}
            alt={provider.images[0]?.alt || provider.name}
            fallbackTitle={provider.name}
            className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
          />
        </Link>
      )}

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          {!isVenue ? (
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#FBF7F2] border border-[#E6DDD3] text-[#5B1E3F] flex items-center justify-center shrink-0">
                <FacilitySymbol
                  categorySlug={provider.categorySlug}
                  providerSlug={provider.slug}
                  className="w-5 h-5"
                />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#5B1E3F] block truncate">
                  {provider.categoryName}
                </span>
                <Link to={detailPath} className="block group">
                  <h3 className="font-display text-lg font-semibold text-[#1E191B] group-hover:text-[#5B1E3F] transition-colors line-clamp-1">
                    {provider.name}
                  </h3>
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2 text-xs text-[#5D5358]">
                <span className="font-semibold text-[#5B1E3F] truncate">{provider.categoryName}</span>
                {provider.allowsOwnFood && (
                  <span className="inline-flex items-center gap-1 font-medium text-[#2E6F40] shrink-0">
                    <Utensils className="w-3 h-3" aria-hidden="true" />
                    Own Food
                  </span>
                )}
              </div>

              <Link to={detailPath} className="block group">
                <h3 className="font-display text-lg font-semibold text-[#1E191B] group-hover:text-[#5B1E3F] transition-colors line-clamp-1">
                  {provider.name}
                </h3>
              </Link>
            </>
          )}

          <p className="text-xs text-[#5D5358] line-clamp-2 leading-relaxed">
            {provider.description}
          </p>
        </div>

        <div className="pt-3.5 border-t border-[#E6DDD3] space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs text-[#5D5358]">Starting</span>
            <span className="text-sm font-semibold text-[#1E191B] tabular-nums">
              {formatCompactPkr(provider.startingPricePkr)}{' '}
              <span className="text-xs font-normal text-[#5D5358]">{provider.priceUnitLabel}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={detailPath}
              className="flex-1 inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-[#1E191B] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors whitespace-nowrap"
            >
              Details
            </Link>
            <Link
              to={`${detailPath}#request-booking`}
              className="flex-1 inline-flex items-center justify-center px-3 py-2 text-xs font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors whitespace-nowrap"
            >
              {isVenue ? 'Book Venue' : 'Book Now'}
            </Link>
          </div>
          {onQuickInquiry && (
            <button
              type="button"
              onClick={() => onQuickInquiry(provider)}
              className="w-full text-center text-[11px] font-medium text-[#5B1E3F] hover:underline"
            >
              Or send a quick question
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
