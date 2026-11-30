import React, { useState } from 'react';
import { CalendarHeart } from 'lucide-react';

interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  fallbackTitle?: string;
}

export function MediaImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  eager = false,
  fallbackTitle,
}: MediaImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="w-full h-full bg-gradient-to-br from-[#F4EDE4] via-[#EFE4D8] to-[#E6D6C7] flex flex-col items-center justify-center p-4 text-center"
        role="img"
        aria-label={alt}
      >
        <CalendarHeart className="w-7 h-7 text-[#5B1E3F]/60 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-[#5D5358] line-clamp-2 max-w-[180px]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
