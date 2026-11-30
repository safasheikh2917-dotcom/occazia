import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToast } from '../hooks/useToast';

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)]"
    >
      {toasts.map((toast) => {
        const isError = toast.variant === 'error';
        const isInfo = toast.variant === 'info';
        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-3 p-4 rounded-xl border shadow-lg transition-all duration-200 ${
              isError
                ? 'bg-[#FFF5F4] border-[#E8B4AE] text-[#6B1D1D]'
                : isInfo
                ? 'bg-[#FBF7F2] border-[#E6DDD3] text-[#1E191B]'
                : 'bg-[#FBF7F2] border-[#5B1E3F]/20 text-[#1E191B]'
            }`}
          >
            {isError ? (
              <AlertCircle className="w-5 h-5 text-[#B42318] shrink-0 mt-0.5" aria-hidden="true" />
            ) : isInfo ? (
              <Info className="w-5 h-5 text-[#5B1E3F] shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#2E6F40] shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#5D5358] mt-1 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-1 rounded-lg text-[#5D5358] hover:text-[#1E191B] hover:bg-black/5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B1E3F]"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
