import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Info,
  MessageSquare,
  Users,
} from 'lucide-react';
import { PaymentMethodInline, PaymentMethodSelector, PAYMENT_METHOD_META } from './PaymentMethodBadge';
import { OCCASION_CATEGORIES } from '../data/categories';
import { createBookingRequest } from '../lib/api';
import {
  downloadBookingIcs,
  formatDisplayDate,
  formatPkr,
  getTodayDateString,
  getTomorrowDateString,
  isFutureDate,
  isValidPakistaniMobile,
} from '../lib/utils';
import { useToast } from '../hooks/useToast';
import {
  Booking,
  BookingSummary,
  OccasionType,
  PaymentMethod,
  ServicePackage,
  TimeSlot,
} from '../types';

interface BookingRequestCardProps {
  targetType: 'venue' | 'provider';
  targetId: string;
  targetSlug: string;
  targetName: string;
  targetArea?: string;
  targetCategory: string;
  defaultEventType?: OccasionType;
  availableEventTypes: OccasionType[];
  packages: ServicePackage[];
  basePricePkr: number;
  capacityMin?: number;
  capacityMax?: number;
  allowsOwnFood?: boolean;
  onOpenInquiry: () => void;
}

const TIME_SLOTS: TimeSlot[] = ['Morning', 'Afternoon', 'Evening', 'Full day'];

export function BookingRequestCard({
  targetType,
  targetId,
  targetSlug,
  targetName,
  targetArea,
  targetCategory,
  defaultEventType,
  availableEventTypes,
  packages,
  basePricePkr,
  capacityMin,
  capacityMax,
  allowsOwnFood,
  onOpenInquiry,
}: BookingRequestCardProps) {
  const { showToast } = useToast();
  const supportsOwnFoodOption =
    Boolean(allowsOwnFood) ||
    (targetCategory !== 'Catering & Food' &&
      targetCategory !== 'Private Dining & Restaurants' &&
      targetCategory !== 'Restaurants');

  const eventOptions =
    availableEventTypes.length > 0
      ? availableEventTypes
      : OCCASION_CATEGORIES.map((o) => o.title);

  const [eventType, setEventType] = useState<OccasionType>(defaultEventType || eventOptions[0]);
  const [eventDate, setEventDate] = useState(getTomorrowDateString());
  const [timeSlot, setTimeSlot] = useState<TimeSlot>('Evening');
  const [guestCount, setGuestCount] = useState<number>(
    capacityMin ? Math.max(capacityMin, Math.min(150, capacityMax || 150)) : 100
  );
  const [selectedPackageId, setSelectedPackageId] = useState<string>(packages[0]?.id || 'standard');
  const [arrangeOwnFood, setArrangeOwnFood] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [paymentAccountNote, setPaymentAccountNote] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const selectedPackage = useMemo(
    () => packages.find((p) => p.id === selectedPackageId) || packages[0],
    [packages, selectedPackageId]
  );

  const estimatedPricePkr = useMemo(() => {
    const safeGuests = Number.isFinite(guestCount) && guestCount > 0 ? guestCount : 1;
    if (!selectedPackage) {
      return basePricePkr;
    }
    if (selectedPackage.unit === 'per-guest') {
      return selectedPackage.pricePkr * safeGuests;
    }
    return selectedPackage.pricePkr;
  }, [selectedPackage, guestCount, basePricePkr]);

  const validateDetails = (): boolean => {
    const next: Record<string, string> = {};
    if (!eventDate || !isFutureDate(eventDate)) {
      next.eventDate = 'Please select today or an upcoming date.';
    }
    if (!guestCount || guestCount < 1) {
      next.guestCount = 'Guest count must be at least 1.';
    } else if (targetType === 'venue' && capacityMax && guestCount > capacityMax) {
      next.guestCount = `Exceeds venue capacity (max ${capacityMax} guests).`;
    } else if (targetType === 'venue' && capacityMin && guestCount < capacityMin) {
      next.guestCount = `Minimum recommended capacity is ${capacityMin} guests.`;
    }
    if (!customerName.trim()) {
      next.customerName = 'Please enter your name.';
    }
    if (!isValidPakistaniMobile(customerPhone)) {
      next.customerPhone = 'Enter a valid 10–15 digit mobile number (e.g. 0300-1234567).';
    }
    setErrors(next);
    const firstError = Object.values(next)[0];
    if (firstError) {
      showToast('Please check booking details', firstError, 'error');
    }
    return Object.keys(next).length === 0;
  };

  const bookingSummary: BookingSummary = useMemo(
    () => ({
      targetType,
      targetId,
      targetSlug,
      targetName,
      ...(targetArea ? { targetArea } : {}),
      targetCategory,
      eventType,
      eventDate,
      timeSlot,
      guestCount,
      packageId: selectedPackage?.id,
      packageName: selectedPackage?.name || 'Standard Booking Option',
      estimatedPricePkr,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      notes: notes.trim(),
      foodArrangement: supportsOwnFoodOption && arrangeOwnFood ? 'own-food' : undefined,
      paymentMethod,
      paymentAccountNote:
        paymentMethod === 'Cash' ? undefined : paymentAccountNote.trim() || undefined,
    }),
    [
      targetType,
      targetId,
      targetSlug,
      targetName,
      targetArea,
      targetCategory,
      eventType,
      eventDate,
      timeSlot,
      guestCount,
      selectedPackage,
      estimatedPricePkr,
      customerName,
      customerPhone,
      notes,
      supportsOwnFoodOption,
      arrangeOwnFood,
      paymentMethod,
      paymentAccountNote,
    ]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateDetails()) return;
    setSubmitting(true);
    try {
      const created = await createBookingRequest(bookingSummary);
      setConfirmedBooking(created);
      showToast('Booking Request Sent', `Reference ${created.referenceNumber} saved.`);
    } catch {
      showToast('Submission failed', 'Please check your details and try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <aside
        id="request-booking"
        aria-label="Booking Request Confirmation"
        className="bg-white rounded-2xl border border-[#E6DDD3] shadow-sm p-6 space-y-5"
      >
        <div className="text-center space-y-2.5 pb-4 border-b border-[#E6DDD3]">
          <div className="w-12 h-12 rounded-2xl bg-[#2E6F40]/10 text-[#2E6F40] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
            Booking Request Sent
          </h2>
          <p className="text-xs text-[#5D5358]">
            Reference:{' '}
            <span className="font-semibold text-[#5B1E3F] tabular-nums">
              {confirmedBooking.referenceNumber}
            </span>
          </p>
        </div>

        <dl className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#5D5358]">Selection</dt>
            <dd className="font-medium text-[#1E191B] text-right">{confirmedBooking.targetName}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#5D5358]">Occasion</dt>
            <dd className="font-medium text-[#1E191B]">{confirmedBooking.eventType}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#5D5358] inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" /> Date & Slot
            </dt>
            <dd className="font-medium text-[#1E191B] tabular-nums">
              {formatDisplayDate(confirmedBooking.eventDate)} · {confirmedBooking.timeSlot}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#5D5358] inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" aria-hidden="true" /> Guests
            </dt>
            <dd className="font-medium text-[#1E191B] tabular-nums">
              {confirmedBooking.guestCount}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#5D5358]">Payment Method</dt>
            <dd>
              <PaymentMethodInline
                method={confirmedBooking.paymentMethod}
                note={confirmedBooking.paymentAccountNote}
              />
            </dd>
          </div>
          {confirmedBooking.foodArrangement === 'own-food' && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#5D5358]">Food</dt>
              <dd className="font-medium text-[#2E6F40]">Own food arranged</dd>
            </div>
          )}
          <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#E6DDD3]">
            <dt className="font-medium text-[#1E191B]">Estimated Total</dt>
            <dd className="font-display text-xl font-semibold text-[#5B1E3F] tabular-nums">
              {formatPkr(confirmedBooking.estimatedPricePkr)}
            </dd>
          </div>
        </dl>

        <div className="p-3.5 rounded-xl bg-[#F4EDE4] border border-[#E6DDD3] text-xs text-[#5D5358] leading-relaxed">
          Our manager will review your date and contact{' '}
          <span className="font-semibold text-[#1E191B] tabular-nums">
            {confirmedBooking.customerPhone}
          </span>{' '}
          to confirm availability and finalize {confirmedBooking.paymentMethod || 'Cash'} payment.
        </div>

        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Link
              to="/my-bookings"
              className="flex-1 inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
            >
              View My Bookings
            </Link>
            <button
              type="button"
              onClick={() => downloadBookingIcs(confirmedBooking)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#1E191B] bg-white hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors"
            >
              <CalendarPlus className="w-4 h-4" aria-hidden="true" />
              Calendar (.ics)
            </button>
          </div>
          <button
            type="button"
            onClick={() => setConfirmedBooking(null)}
            className="w-full py-2 text-xs font-medium text-[#5B1E3F] hover:underline"
          >
            Submit another booking request
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside
      id="request-booking"
      aria-label="Quick Booking Request"
      className="bg-white rounded-2xl border border-[#E6DDD3] shadow-sm p-6 space-y-5"
    >
      <div className="border-b border-[#E6DDD3] pb-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-[#1E191B]">
            Book in One Step
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5B1E3F]">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            Fast request
          </span>
        </div>
        <p className="text-xs text-[#5D5358] mt-1">
          Pick your date, guest count, and payment preference—confirmed directly with no online fee.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="bk-event-type" className="block text-xs font-medium text-[#1E191B] mb-1">
            Occasion Type *
          </label>
          <select
            id="bk-event-type"
            value={eventType}
            onChange={(e) => setEventType(e.target.value as OccasionType)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
          >
            {eventOptions.map((ev) => (
              <option key={ev} value={ev}>
                {ev}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="bk-date" className="block text-xs font-medium text-[#1E191B] mb-1">
              Event Date *
            </label>
            <input
              id="bk-date"
              type="date"
              min={getTodayDateString()}
              value={eventDate}
              onChange={(e) => {
                setEventDate(e.target.value);
                setErrors((prev) => ({ ...prev, eventDate: '' }));
              }}
              className="w-full px-3 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F] tabular-nums"
            />
            {errors.eventDate && <p className="text-xs text-[#B42318] mt-1">{errors.eventDate}</p>}
          </div>

          <div>
            <label htmlFor="bk-slot" className="block text-xs font-medium text-[#1E191B] mb-1">
              Time Slot *
            </label>
            <select
              id="bk-slot"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value as TimeSlot)}
              className="w-full px-3 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="bk-guests" className="text-xs font-medium text-[#1E191B]">
                Guests *
              </label>
              {targetType === 'venue' && capacityMin && capacityMax && (
                <span className="text-[11px] text-[#5D5358] tabular-nums">
                  {capacityMin}–{capacityMax}
                </span>
              )}
            </div>
            <input
              id="bk-guests"
              type="number"
              min={1}
              max={capacityMax || 2500}
              value={guestCount}
              onChange={(e) => {
                setGuestCount(Number(e.target.value));
                setErrors((prev) => ({ ...prev, guestCount: '' }));
              }}
              className="w-full px-3 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F] tabular-nums"
            />
            {errors.guestCount && (
              <p className="text-xs text-[#B42318] mt-1">{errors.guestCount}</p>
            )}
          </div>

          {packages.length > 0 && (
            <div>
              <label htmlFor="bk-package" className="block text-xs font-medium text-[#1E191B] mb-1">
                Package
              </label>
              <select
                id="bk-package"
                value={selectedPackageId}
                onChange={(e) => setSelectedPackageId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
              >
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name} ({formatPkr(pkg.pricePkr)}
                    {pkg.unit === 'per-guest'
                      ? '/guest'
                      : pkg.unit === 'per-day'
                      ? '/day'
                      : ''}
                    )
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="bk-name" className="block text-xs font-medium text-[#1E191B] mb-1">
              Your Name *
            </label>
            <input
              id="bk-name"
              type="text"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                setErrors((prev) => ({ ...prev, customerName: '' }));
              }}
              placeholder="Full name"
              className="w-full px-3 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
            />
            {errors.customerName && (
              <p className="text-xs text-[#B42318] mt-1">{errors.customerName}</p>
            )}
          </div>

          <div>
            <label htmlFor="bk-phone" className="block text-xs font-medium text-[#1E191B] mb-1">
              Mobile Number *
            </label>
            <input
              id="bk-phone"
              type="tel"
              value={customerPhone}
              onChange={(e) => {
                setCustomerPhone(e.target.value);
                setErrors((prev) => ({ ...prev, customerPhone: '' }));
              }}
              placeholder="03XX-XXXXXXX"
              className="w-full px-3 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F] tabular-nums"
            />
            {errors.customerPhone && (
              <p className="text-xs text-[#B42318] mt-1">{errors.customerPhone}</p>
            )}
          </div>
        </div>

        {supportsOwnFoodOption && (
          <label className="flex items-start gap-3 p-3 rounded-xl bg-[#FBF7F2] border border-[#E6DDD3] cursor-pointer hover:border-[#5B1E3F]/50 transition-colors">
            <input
              type="checkbox"
              checked={arrangeOwnFood}
              onChange={(e) => setArrangeOwnFood(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#5B1E3F] rounded"
            />
            <span className="text-xs leading-relaxed">
              <span className="font-semibold text-[#1E191B] block">
                I will arrange my own food
              </span>
              <span className="text-[#5D5358]">
                Bring home-cooked food or your own outside caterer.
              </span>
            </span>
          </label>
        )}

        <fieldset>
          <legend className="block text-xs font-medium text-[#1E191B] mb-1.5">
            Payment Method *
          </legend>
          <PaymentMethodSelector
            name="paymentMethod"
            value={paymentMethod}
            onChange={setPaymentMethod}
          />
          <p className="text-[11px] text-[#5D5358] mt-1.5">
            {PAYMENT_METHOD_META.find((o) => o.value === paymentMethod)?.hint}.
          </p>
          {(paymentMethod === 'EasyPaisa' || paymentMethod === 'JazzCash') && (
            <div className="mt-2">
              <label
                htmlFor="bk-wallet"
                className="block text-[11px] font-medium text-[#1E191B] mb-1"
              >
                Your {paymentMethod} Number (Optional)
              </label>
              <input
                id="bk-wallet"
                type="tel"
                value={paymentAccountNote}
                onChange={(e) => setPaymentAccountNote(e.target.value)}
                placeholder="03XX-XXXXXXX"
                className="w-full px-3 py-2 text-xs bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F] tabular-nums"
              />
            </div>
          )}
        </fieldset>

        <div>
          <label htmlFor="bk-notes" className="block text-xs font-medium text-[#1E191B] mb-1">
            Special Preferences (Optional)
          </label>
          <textarea
            id="bk-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Segregated seating, timings, decor theme, or custom setup requests..."
            className="w-full px-3.5 py-2 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
          />
        </div>

        {/* Live Price Estimate */}
        <div className="p-3.5 rounded-xl bg-[#F4EDE4]/70 border border-[#E6DDD3] space-y-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-[#5D5358]">Estimated Total</span>
            <span className="text-xl font-display font-semibold text-[#5B1E3F] tabular-nums">
              {formatPkr(estimatedPricePkr)}
            </span>
          </div>
          <p className="text-[11px] text-[#5D5358] flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#5B1E3F] shrink-0" aria-hidden="true" />
            Pay via {paymentMethod} after manager confirmation
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] disabled:opacity-60 rounded-xl transition-colors"
        >
          {submitting ? 'Submitting Request...' : 'Confirm Booking Request'}
        </button>

        <button
          type="button"
          onClick={onOpenInquiry}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-[#5B1E3F] hover:underline"
        >
          <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
          Have a question first? Send an inquiry
        </button>
      </form>
    </aside>
  );
}
