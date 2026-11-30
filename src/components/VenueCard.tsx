import React from 'react';
import { Link } from 'react-router-dom';
import { Users, ArrowRight } from 'lucide-react';
import { Venue } from '../types';
import { formatCompactPkr } from '../lib/utils';
import { MediaImage } from './MediaImage';

interface VenueCardProps {
  venue: Venue;
  layout?: 'grid' | 'list';
  onQuickInquiry?: (venue: Venue) => void;
}

export function VenueCard({ venue, layout = 'grid', onQuickInquiry }: VenueCardProps) {
  const detailPath = `/venues/${venue.slug}`;

  if (layout === 'list') {
    return (
      <article className="bg-white rounded-2xl border border-[#E6DDD3] overflow-hidden hover:shadow-md transition-all duration-200 flex flex-col md:flex-row">
        <Link to={detailPath} className="md:w-72 lg:w-80 aspect-[4/3] md:aspect-auto shrink-0 overflow-hidden bg-[#F4EDE4]">
          <MediaImage
            src={venue.images[0]?.url}
            alt={venue.images[0]?.alt || venue.name}
            fallbackTitle={venue.name}
            className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
          />
        </Link>

        <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5D5358]">
              <span className="font-medium text-[#5B1E3F]">{venue.venueType}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                {venue.capacityMin}–{venue.capacityMax} guests
              </span>
            </div>

            <Link to={detailPath} className="block group">
              <h3 className="font-display text-xl font-semibold text-[#1E191B] group-hover:text-[#5B1E3F] transition-colors">
                {venue.name}
              </h3>
            </Link>

            <p className="text-sm text-[#5D5358] line-clamp-2 leading-relaxed">{venue.description}</p>

            <div className="pt-1 flex flex-wrap gap-1.5">
              {venue.facilities.slice(0, 4).map((fac) => (
                <span
                  key={fac}
                  className="text-xs px-2.5 py-0.5 rounded-md bg-[#FBF7F2] text-[#5D5358] border border-[#E6DDD3]"
                >
                  {fac}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E6DDD3] flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs text-[#5D5358] block">Estimated Range</span>
              <span className="text-base font-semibold text-[#1E191B] tabular-nums">
                {formatCompactPkr(venue.priceMinPkr)} – {formatCompactPkr(venue.priceMaxPkr)}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {onQuickInquiry && (
                <button
                  type="button"
                  onClick={() => onQuickInquiry(venue)}
                  className="px-3.5 py-2 text-sm font-medium text-[#5B1E3F] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  Send Inquiry
                </button>
              )}
              <Link
                to={detailPath}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                View Details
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
      <Link to={detailPath} className="aspect-[4/3] overflow-hidden bg-[#F4EDE4] block">
        <MediaImage
          src={venue.images[0]?.url}
          alt={venue.images[0]?.alt || venue.name}
          fallbackTitle={venue.name}
          className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#5D5358] truncate">
            <span className="font-medium text-[#5B1E3F] shrink-0">{venue.venueType}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums shrink-0">{venue.capacityMax} guests</span>
          </div>

          <Link to={detailPath} className="block group">
            <h3 className="font-display text-lg font-semibold text-[#1E191B] group-hover:text-[#5B1E3F] transition-colors line-clamp-1">
              {venue.name}
            </h3>
          </Link>

          <p className="text-xs text-[#5D5358] line-clamp-1">
            Ideal for {venue.eventTypes.slice(0, 3).join(', ')}
          </p>

          <div className="pt-1 flex flex-wrap gap-1.5">
            {venue.facilities.slice(0, 3).map((fac) => (
              <span
                key={fac}
                className="text-[11px] px-2 py-0.5 rounded-md bg-[#FBF7F2] text-[#5D5358] border border-[#E6DDD3]"
              >
                {fac}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-3.5 border-t border-[#E6DDD3] space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs text-[#5D5358]">From</span>
            <span className="text-sm font-semibold text-[#1E191B] tabular-nums">
              {formatCompactPkr(venue.priceMinPkr)} – {formatCompactPkr(venue.priceMaxPkr)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={detailPath}
              className="flex-1 inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-[#1E191B] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors whitespace-nowrap"
            >
              View Details
            </Link>
            {onQuickInquiry ? (
              <button
                type="button"
                onClick={() => onQuickInquiry(venue)}
                className="flex-1 inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors whitespace-nowrap"
              >
                Book / Inquire
              </button>
            ) : (
              <Link
                to={`${detailPath}#request-booking`}
                className="flex-1 inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors whitespace-nowrap"
              >
                Request Booking
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
