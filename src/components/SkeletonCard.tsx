import React from 'react';

export function SkeletonCard({ layout = 'grid' }: { layout?: 'grid' | 'list' }) {
  if (layout === 'list') {
    return (
      <div className="bg-white rounded-2xl border border-[#E6DDD3] p-4 flex flex-col sm:flex-row gap-5 animate-pulse">
        <div className="sm:w-64 h-44 bg-[#EFE7DD] rounded-xl shrink-0" />
        <div className="flex-1 space-y-3 py-1">
          <div className="h-3.5 w-32 bg-[#EFE7DD] rounded" />
          <div className="h-5 w-2/3 bg-[#EFE7DD] rounded" />
          <div className="h-3.5 w-full bg-[#EFE7DD] rounded" />
          <div className="h-3.5 w-3/4 bg-[#EFE7DD] rounded" />
          <div className="pt-3 flex justify-between items-center">
            <div className="h-5 w-36 bg-[#EFE7DD] rounded" />
            <div className="h-9 w-28 bg-[#EFE7DD] rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#E6DDD3] overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-[#EFE7DD]" />
      <div className="p-5 space-y-3">
        <div className="h-3.5 w-28 bg-[#EFE7DD] rounded" />
        <div className="h-5 w-3/4 bg-[#EFE7DD] rounded" />
        <div className="h-3.5 w-full bg-[#EFE7DD] rounded" />
        <div className="pt-2 flex items-center justify-between">
          <div className="h-5 w-28 bg-[#EFE7DD] rounded" />
          <div className="h-9 w-24 bg-[#EFE7DD] rounded-xl" />
        </div>
      </div>
    </div>
  );
}
