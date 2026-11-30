import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { MediaImage } from './MediaImage';

interface GalleryLightboxProps {
  images: { url: string; alt: string }[];
  title: string;
}

export function GalleryLightbox({ images, title }: GalleryLightboxProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setActiveIndex((i) => (i + 1) % images.length);
      if (e.key === 'ArrowLeft') setActiveIndex((i) => (i - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, images.length]);

  const current = images[activeIndex] || images[0];

  return (
    <>
      <div className="space-y-3">
        <div className="relative aspect-[16/9] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-[#F4EDE4] border border-[#E6DDD3] group">
          <MediaImage
            src={current?.url}
            alt={current?.alt || title}
            fallbackTitle={title}
            eager
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Open image gallery lightbox"
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#FBF7F2] bg-[#1E191B]/75 hover:bg-[#1E191B] backdrop-blur-xs rounded-xl transition-colors"
          >
            <Expand className="w-3.5 h-3.5" aria-hidden="true" />
            View Photos ({images.length})
          </button>
        </div>

        {images.length > 1 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {images.map((img, idx) => (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all ${
                  idx === activeIndex
                    ? 'border-[#5B1E3F] ring-2 ring-[#5B1E3F]/20'
                    : 'border-transparent opacity-80 hover:opacity-100'
                }`}
                aria-label={`Select photo ${idx + 1}`}
              >
                <MediaImage
                  src={img.url}
                  alt={img.alt}
                  fallbackTitle={title}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photo gallery`}
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((i) => (i - 1 + images.length) % images.length);
              }}
              aria-label="Previous photo"
              className="absolute left-4 p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <div className="max-w-5xl w-full max-h-[82vh] flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <img
              src={current?.url}
              alt={current?.alt || title}
              className="max-h-[74vh] w-auto max-w-full rounded-xl object-contain"
            />
            <p className="text-xs text-white/80 text-center">
              {current?.alt} ({activeIndex + 1} / {images.length})
            </p>
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((i) => (i + 1) % images.length);
              }}
              aria-label="Next photo"
              className="absolute right-4 p-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </>
  );
}
