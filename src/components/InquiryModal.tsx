import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, Send } from 'lucide-react';
import { OCCASION_CATEGORIES } from '../data/categories';
import { createInquiry } from '../lib/api';
import { getTodayDateString, isFutureDate, isValidPakistaniMobile } from '../lib/utils';
import { useToast } from '../hooks/useToast';
import { Inquiry, OccasionType, PaymentMethod } from '../types';
import { PaymentMethodSelector } from './PaymentMethodBadge';

interface InquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: 'venue' | 'provider';
  targetId: string;
  targetName: string;
  defaultEventType?: OccasionType;
}

export function InquiryModal({
  isOpen,
  onClose,
  targetType,
  targetId,
  targetName,
  defaultEventType = 'Family Gatherings',
}: InquiryModalProps) {
  const { showToast } = useToast();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [eventType, setEventType] = useState<OccasionType>(defaultEventType);
  const [eventDate, setEventDate] = useState('');
  const [guestCount, setGuestCount] = useState('150');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedInquiry, setSubmittedInquiry] = useState<Inquiry | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSubmittedInquiry(null);
    setErrors({});
    setEventType(defaultEventType);
    setPaymentMethod('Cash');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, defaultEventType, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const next: Record<string, string> = {};
    if (!customerName.trim()) next.customerName = 'Please enter your full name.';
    if (!isValidPakistaniMobile(customerPhone)) {
      next.customerPhone = 'Enter a valid 10–15 digit mobile number (e.g. 0300-1234567).';
    }
    if (eventDate && !isFutureDate(eventDate)) {
      next.eventDate = 'Please select today or an upcoming date.';
    }
    if (!message.trim()) next.message = 'Please share a few details about your inquiry.';
    setErrors(next);
    const firstError = Object.values(next)[0];
    if (firstError) {
      showToast('Please check inquiry details', firstError, 'error');
    }
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const saved = await createInquiry({
        targetType,
        targetId,
        targetName,
        eventType,
        eventDate: eventDate || undefined,
        guestCount: guestCount ? Number(guestCount) : undefined,
        paymentMethod,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        message: message.trim(),
      });
      setSubmittedInquiry(saved);
      showToast('Inquiry Sent', `Reference ${saved.referenceNumber} saved to this device.`);
    } catch {
      showToast('Could not send inquiry', 'Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#FBF7F2] rounded-2xl border border-[#E6DDD3] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-white border-b border-[#E6DDD3] flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#5B1E3F]">Direct Inquiry</p>
            <h2 id="inquiry-modal-title" className="font-display text-xl font-semibold text-[#1E191B] line-clamp-1">
              {targetName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry modal"
            className="p-2 rounded-xl text-[#5D5358] hover:text-[#1E191B] hover:bg-[#F4EDE4] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {submittedInquiry ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#2E6F40]/10 text-[#2E6F40] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-2xl font-semibold text-[#1E191B]">Inquiry Submitted</h3>
                <p className="text-sm text-[#5D5358]">
                  Reference: <span className="font-semibold text-[#5B1E3F] tabular-nums">{submittedInquiry.referenceNumber}</span>
                </p>
              </div>
              <p className="text-sm text-[#5D5358] leading-relaxed max-w-md mx-auto">
                Your inquiry for <strong className="text-[#1E191B]">{targetName}</strong> has been saved. In a live launch, the provider receives this directly and reaches out on{' '}
                <span className="tabular-nums font-medium">{submittedInquiry.customerPhone}</span>.
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 text-sm font-medium text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-name" className="block text-xs font-medium text-[#1E191B] mb-1.5">
                    Your Full Name *
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ayesha Kakar"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
                  />
                  {errors.customerName && <p className="text-xs text-[#B42318] mt-1">{errors.customerName}</p>}
                </div>

                <div>
                  <label htmlFor="inq-phone" className="block text-xs font-medium text-[#1E191B] mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    id="inq-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F] tabular-nums"
                  />
                  {errors.customerPhone && <p className="text-xs text-[#B42318] mt-1">{errors.customerPhone}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="inq-event" className="block text-xs font-medium text-[#1E191B] mb-1.5">
                    Occasion Type
                  </label>
                  <select
                    id="inq-event"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value as OccasionType)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
                  >
                    {OCCASION_CATEGORIES.map((occ) => (
                      <option key={occ.id} value={occ.title}>
                        {occ.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="inq-date" className="block text-xs font-medium text-[#1E191B] mb-1.5">
                    Tentative Date
                  </label>
                  <input
                    id="inq-date"
                    type="date"
                    min={getTodayDateString()}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F] tabular-nums"
                  />
                  {errors.eventDate && <p className="text-xs text-[#B42318] mt-1">{errors.eventDate}</p>}
                </div>

                <div>
                  <label htmlFor="inq-guests" className="block text-xs font-medium text-[#1E191B] mb-1.5">
                    Est. Guests
                  </label>
                  <input
                    id="inq-guests"
                    type="number"
                    min={1}
                    max={3000}
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F] tabular-nums"
                  />
                </div>
              </div>

              <fieldset>
                <legend className="block text-xs font-medium text-[#1E191B] mb-1.5">
                  Payment Method
                </legend>
                <PaymentMethodSelector
                  name="inquiryPaymentMethod"
                  value={paymentMethod}
                  onChange={setPaymentMethod}
                  compact
                />
              </fieldset>

              <div>
                <label htmlFor="inq-message" className="block text-xs font-medium text-[#1E191B] mb-1.5">
                  Message or Questions *
                </label>
                <textarea
                  id="inq-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask about date availability, custom menu options, or viewing timings..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
                />
                {errors.message && <p className="text-xs text-[#B42318] mt-1">{errors.message}</p>}
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium text-[#5D5358] hover:text-[#1E191B] rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] disabled:opacity-60 rounded-xl transition-colors"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  {submitting ? 'Sending...' : 'Send Inquiry'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
