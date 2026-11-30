import React from 'react';
import { PaymentMethod } from '../types';

export const PAYMENT_METHOD_META: {
  value: PaymentMethod;
  label: string;
  hint: string;
}[] = [
  { value: 'Cash', label: 'Cash', hint: 'Pay in person upon confirmation' },
  { value: 'EasyPaisa', label: 'EasyPaisa', hint: 'Pay via mobile wallet after confirmation' },
  { value: 'JazzCash', label: 'JazzCash', hint: 'Pay via mobile wallet after confirmation' },
];

export function PaymentMethodSymbol({
  method,
  size = 'md',
}: {
  method: PaymentMethod;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims =
    size === 'sm'
      ? 'w-5 h-5 rounded-md'
      : size === 'lg'
      ? 'w-8 h-8 rounded-xl'
      : 'w-6 h-6 rounded-lg';

  if (method === 'EasyPaisa') {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 bg-[#00A859] text-white shadow-2xs ${dims}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none">
          <path
            d="M4.5 7.5A2.5 2.5 0 0 1 7 5h10a2.5 2.5 0 0 1 2.5 2.5v9A2.5 2.5 0 0 1 17 19H7a2.5 2.5 0 0 1-2.5-2.5v-9Z"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M8.5 12.2c0-1.5 1.1-2.5 2.5-2.5s2.2.8 2.2 2c0 .9-.7 1.4-1.6 1.6l-1.9.4c.3.8 1 1.3 1.9 1.3.7 0 1.3-.2 1.8-.6"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="16.3" cy="12" r="1.2" fill="currentColor" />
        </svg>
      </span>
    );
  }

  if (method === 'JazzCash') {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 bg-[#C81E2B] text-white shadow-2xs relative overflow-hidden ${dims}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none">
          <rect x="4" y="4.5" width="16" height="15" rx="3" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M12.5 7.8 9.2 12.4h2.9l-.6 3.8 3.4-4.7h-2.9l.5-3.7Z"
            fill="#FBBF24"
          />
        </svg>
      </span>
    );
  }

  // Cash symbol
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 bg-[#2E6F40] text-white shadow-2xs ${dims}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none">
        <rect x="3.5" y="6.5" width="17" height="11" rx="2" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="2.4" stroke="currentColor" strokeWidth="1.6" />
        <path d="M6.5 9.5v5M17.5 9.5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function PaymentMethodInline({
  method,
  note,
  size = 'sm',
}: {
  method?: PaymentMethod;
  note?: string;
  size?: 'sm' | 'md';
}) {
  const safeMethod: PaymentMethod = method || 'Cash';
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-[#1E191B]">
      <PaymentMethodSymbol method={safeMethod} size={size} />
      <span>
        {safeMethod}
        {note ? ` (${note})` : ''}
      </span>
    </span>
  );
}

export function PaymentMethodSelector({
  value,
  onChange,
  name,
  compact = false,
}: {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  name: string;
  compact?: boolean;
}) {
  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Payment Method">
      {PAYMENT_METHOD_META.map((opt) => {
        const selected = value === opt.value;
        return (
          <label
            key={opt.value}
            className={`relative flex flex-col items-center justify-center gap-1.5 px-2.5 ${
              compact ? 'py-2' : 'py-2.5'
            } rounded-xl border text-xs font-semibold cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-[#5B1E3F] focus-within:ring-offset-1 ${
              selected
                ? 'bg-[#5B1E3F] text-[#FBF7F2] border-[#5B1E3F]'
                : 'bg-[#FBF7F2] text-[#1E191B] border-[#E6DDD3] hover:border-[#5B1E3F]/50'
            }`}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={selected}
              onChange={() => onChange(opt.value)}
              className="sr-only"
            />
            <PaymentMethodSymbol method={opt.value} size={compact ? 'sm' : 'md'} />
            <span>{opt.label}</span>
          </label>
        );
      })}
    </div>
  );
}
