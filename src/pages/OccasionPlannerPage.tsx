import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Receipt,
  Sparkles,
  Users,
  Utensils,
} from 'lucide-react';
import {
  OCCASION_CATEGORIES,
  SERVICE_CATEGORIES,
} from '../data/categories';
import { usePageMeta } from '../hooks/usePageMeta';
import { useToast } from '../hooks/useToast';
import {
  createBookingRequest,
  createInquiry,
  getAllProvidersMerged,
} from '../lib/api';
import {
  formatCompactPkr,
  formatDisplayDate,
  formatPkr,
  getTodayDateString,
  getTomorrowDateString,
  isFutureDate,
  isValidPakistaniMobile,
} from '../lib/utils';
import {
  Booking,
  Inquiry,
  OccasionType,
  PaymentMethod,
  Provider,
  ServiceCategorySlug,
  TimeSlot,
} from '../types';
import { CategoryIcon } from '../components/CategoryIcon';
import { MediaImage } from '../components/MediaImage';
import { PaymentMethodInline, PaymentMethodSelector } from '../components/PaymentMethodBadge';

const VENUE_SLUGS: ServiceCategorySlug[] = ['farmhouses-resorts', 'restaurants'];

function calculateProviderPrice(provider: Provider, guestCount: number, packageId?: string): {
  amount: number;
  unitNote: string;
  packageName: string;
} {
  const pkg =
    (packageId ? provider.packages.find((p) => p.id === packageId) : undefined) ||
    provider.packages[0];
  const safeGuests = Math.max(1, Number.isFinite(guestCount) ? guestCount : 1);

  if (pkg) {
    if (pkg.unit === 'per-guest') {
      return {
        amount: pkg.pricePkr * safeGuests,
        unitNote: `${formatPkr(pkg.pricePkr)} × ${safeGuests} guests`,
        packageName: pkg.name,
      };
    }
    return {
      amount: pkg.pricePkr,
      unitNote: pkg.unit === 'per-day' ? 'Per day booking' : 'Flat package',
      packageName: pkg.name,
    };
  }

  const isPerGuest = provider.priceUnitLabel.toLowerCase().includes('guest');
  if (isPerGuest) {
    return {
      amount: provider.startingPricePkr * safeGuests,
      unitNote: `${formatPkr(provider.startingPricePkr)} × ${safeGuests} guests`,
      packageName: 'Standard Option',
    };
  }
  return {
    amount: provider.startingPricePkr,
    unitNote: provider.priceUnitLabel || 'Per event',
    packageName: 'Standard Option',
  };
}

export function OccasionPlannerPage() {
  usePageMeta({
    title: 'Plan Your Event & Calculate Total — Occazia.pk',
    description:
      'Pick your gathering, browse matching venues with transparent PKR prices, add optional supporting services, and see your complete event total.',
  });

  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const paramEventType = searchParams.get('eventType') as OccasionType | null;
  const paramTab = searchParams.get('tab');
  const paramDate = searchParams.get('date');

  const validInitialEvent: OccasionType = OCCASION_CATEGORIES.some(
    (c) => c.title === paramEventType
  )
    ? (paramEventType as OccasionType)
    : 'Family Gatherings';

  const [activeTab, setActiveTab] = useState<1 | 2 | 3>(() =>
    paramTab === 'venues' || paramEventType ? 2 : 1
  );

  const [eventType, setEventType] = useState<OccasionType>(validInitialEvent);
  const [eventDate, setEventDate] = useState<string>(
    paramDate && isFutureDate(paramDate) ? paramDate : getTomorrowDateString()
  );
  const [timeSlot, setTimeSlot] = useState<TimeSlot>('Evening');
  const [guestCount, setGuestCount] = useState<number>(80);

  const [allProviders, setAllProviders] = useState<Provider[]>(() =>
    getAllProvidersMerged(false)
  );
  const [showAllVenues, setShowAllVenues] = useState(false);
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);
  const [selectedVenuePackageId, setSelectedVenuePackageId] = useState<string>('');
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [ownFood, setOwnFood] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [additionalMessage, setAdditionalMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const [submittedResult, setSubmittedResult] = useState<{
    mode: 'booking' | 'inquiry';
    referenceNumber: string;
    totalPkr: number;
    items: { label: string; category: string; pricePkr: number; note: string }[];
    booking?: Booking;
    inquiry?: Inquiry;
  } | null>(null);

  useEffect(() => {
    const syncCatalog = () => setAllProviders(getAllProvidersMerged(false));
    window.addEventListener('occazia-store-updated', syncCatalog);
    window.addEventListener('storage', syncCatalog);
    return () => {
      window.removeEventListener('occazia-store-updated', syncCatalog);
      window.removeEventListener('storage', syncCatalog);
    };
  }, []);

  useEffect(() => {
    if (paramEventType && OCCASION_CATEGORIES.some((c) => c.title === paramEventType)) {
      setEventType(paramEventType);
      setActiveTab(2);
    }
    if (paramDate && isFutureDate(paramDate)) {
      setEventDate(paramDate);
    }
  }, [paramEventType, paramDate]);

  const allVenues = useMemo(
    () => allProviders.filter((p) => VENUE_SLUGS.includes(p.categorySlug)),
    [allProviders]
  );

  const matchingVenues = useMemo(() => {
    const matched = allVenues.filter((v) => v.eventTypes.includes(eventType));
    if (showAllVenues || matched.length === 0) {
      return allVenues;
    }
    return matched;
  }, [allVenues, eventType, showAllVenues]);

  // Auto-select first matching venue when entering or switching gathering if none selected or current venue doesn't match
  useEffect(() => {
    if (matchingVenues.length === 0) return;
    setSelectedVenueId((prev) => {
      if (prev === 'none') return 'none';
      if (prev && matchingVenues.some((v) => v.id === prev)) return prev;
      const first = matchingVenues[0];
      setSelectedVenuePackageId(first.packages[0]?.id || '');
      return first.id;
    });
  }, [matchingVenues]);

  const selectedVenue = useMemo(
    () =>
      selectedVenueId && selectedVenueId !== 'none'
        ? allVenues.find((v) => v.id === selectedVenueId) || null
        : null,
    [allVenues, selectedVenueId]
  );

  // Supporting service providers (non-venue), filtered out catering if ownFood is checked
  const supportingProviders = useMemo(() => {
    const nonVenues = allProviders.filter((p) => !VENUE_SLUGS.includes(p.categorySlug));
    const sorted = [...nonVenues].sort((a, b) => {
      const aMatch = a.eventTypes.includes(eventType) ? 1 : 0;
      const bMatch = b.eventTypes.includes(eventType) ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return b.popularityScore - a.popularityScore;
    });
    return ownFood ? sorted.filter((p) => p.categorySlug !== 'catering-food') : sorted;
  }, [allProviders, eventType, ownFood]);

  const selectedAddons = useMemo(
    () =>
      supportingProviders.filter((p) => selectedAddonIds.includes(p.id)),
    [supportingProviders, selectedAddonIds]
  );

  // Itemized Line Items + Grand Total Calculation
  const itemizedPlan = useMemo(() => {
    const items: {
      id: string;
      label: string;
      category: string;
      pricePkr: number;
      note: string;
    }[] = [];

    if (selectedVenue) {
      const calc = calculateProviderPrice(selectedVenue, guestCount, selectedVenuePackageId);
      items.push({
        id: selectedVenue.id,
        label: `${selectedVenue.name}${calc.packageName ? ` (${calc.packageName})` : ''}`,
        category: selectedVenue.categoryName,
        pricePkr: calc.amount,
        note: calc.unitNote,
      });
    }

    for (const addon of selectedAddons) {
      const calc = calculateProviderPrice(addon, guestCount);
      items.push({
        id: addon.id,
        label: addon.name,
        category: addon.categoryName,
        pricePkr: calc.amount,
        note: calc.unitNote,
      });
    }

    const totalPkr = items.reduce((sum, item) => sum + item.pricePkr, 0);
    const safeGuests = Math.max(1, Number.isFinite(guestCount) ? guestCount : 1);
    const perGuestAvg = Math.round(totalPkr / safeGuests);

    return { items, totalPkr, perGuestAvg };
  }, [selectedVenue, selectedVenuePackageId, selectedAddons, guestCount]);

  const handleSelectVenue = (venue: Provider) => {
    setSelectedVenueId(venue.id);
    setSelectedVenuePackageId(venue.packages[0]?.id || '');
    setErrors((prev) => ({ ...prev, selection: '' }));
  };

  const toggleAddon = (provider: Provider) => {
    setSelectedAddonIds((prev) => {
      const exists = prev.includes(provider.id);
      if (!exists && provider.categorySlug === 'catering-food') {
        setOwnFood(false);
      }
      return exists ? prev.filter((id) => id !== provider.id) : [...prev, provider.id];
    });
    setErrors((prev) => ({ ...prev, selection: '' }));
  };

  const validateTab = (targetTab: 1 | 2 | 3): boolean => {
    const next: Record<string, string> = {};
    if (targetTab === 1) {
      if (!eventDate || !isFutureDate(eventDate)) {
        next.eventDate = 'Please select today or an upcoming date.';
      }
      if (!guestCount || guestCount < 1) {
        next.guestCount = 'Please enter at least 1 guest.';
      }
    }
    if (targetTab === 2) {
      if (!selectedVenue && selectedAddons.length === 0) {
        next.selection = 'Please select a venue or at least one supporting service.';
      }
    }
    if (targetTab === 3) {
      if (!eventDate || !isFutureDate(eventDate)) {
        next.eventDate = 'Please select today or an upcoming date.';
      }
      if (!guestCount || guestCount < 1) {
        next.guestCount = 'Please enter at least 1 guest.';
      }
      if (!selectedVenue && selectedAddons.length === 0) {
        next.selection = 'Please select a venue or at least one supporting service.';
      }
      if (!customerName.trim()) {
        next.customerName = 'Please enter your name.';
      }
      if (!isValidPakistaniMobile(customerPhone)) {
        next.customerPhone = 'Enter a valid 10–15 digit mobile number (e.g. 0300-1234567).';
      }
    }
    setErrors(next);
    const firstError = Object.values(next)[0];
    if (firstError) {
      showToast('Please check required fields', firstError, 'error');
    }
    return Object.keys(next).length === 0;
  };

  const handleTabSwitch = (nextTab: 1 | 2 | 3) => {
    if (nextTab === activeTab) return;
    if (nextTab < activeTab) {
      setActiveTab(nextTab);
      return;
    }
    if (activeTab === 1 && !validateTab(1)) return;
    if (nextTab === 3 && !validateTab(2)) return;
    setActiveTab(nextTab);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateTab(3)) return;
    setSubmitting(true);

    try {
      const addonSummary = selectedAddons
        .map((a) => {
          const c = calculateProviderPrice(a, guestCount);
          return `${a.name} (${formatPkr(c.amount)})`;
        })
        .join(', ');

      if (selectedVenue) {
        const venueCalc = calculateProviderPrice(
          selectedVenue,
          guestCount,
          selectedVenuePackageId
        );
        const notesParts = [
          additionalMessage.trim(),
          addonSummary ? `Supporting Services: ${addonSummary}` : '',
          ownFood ? 'Food: Customer arranging own food (PKR 0)' : '',
          `Itemized Event Total: ${formatPkr(itemizedPlan.totalPkr)}`,
        ].filter(Boolean);

        const savedBooking = await createBookingRequest({
          targetType: 'provider',
          targetId: selectedVenue.id,
          targetSlug: selectedVenue.slug,
          targetName: selectedVenue.name,
          targetCategory: selectedVenue.categoryName,
          eventType,
          eventDate,
          timeSlot,
          guestCount,
          packageId: selectedVenuePackageId || selectedVenue.packages[0]?.id,
          packageName: venueCalc.packageName,
          estimatedPricePkr: itemizedPlan.totalPkr,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          notes: notesParts.join(' · '),
          foodArrangement: ownFood ? 'own-food' : undefined,
          paymentMethod,
        });

        setSubmittedResult({
          mode: 'booking',
          referenceNumber: savedBooking.referenceNumber,
          totalPkr: itemizedPlan.totalPkr,
          items: itemizedPlan.items,
          booking: savedBooking,
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast(
          'Event Booking Submitted',
          `Reference ${savedBooking.referenceNumber} · Total ${formatPkr(itemizedPlan.totalPkr)} saved.`
        );
      } else {
        const savedInquiry = await createInquiry({
          targetType: 'planner',
          targetName: `${eventType} Plan (Services)`,
          eventType,
          eventDate,
          guestCount,
          budgetRange: `Estimated Total ${formatPkr(itemizedPlan.totalPkr)}`,
          requiredServices: Array.from(new Set(selectedAddons.map((a) => a.categorySlug))),
          ownFood,
          paymentMethod,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          message: `${additionalMessage.trim() || 'Event planning request.'} Services: ${addonSummary}. Estimated Total: ${formatPkr(itemizedPlan.totalPkr)}.${ownFood ? ' Customer arranging own food.' : ''}`,
        });

        setSubmittedResult({
          mode: 'inquiry',
          referenceNumber: savedInquiry.referenceNumber,
          totalPkr: itemizedPlan.totalPkr,
          items: itemizedPlan.items,
          inquiry: savedInquiry,
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast(
          'Event Plan Submitted',
          `Reference ${savedInquiry.referenceNumber} · Total ${formatPkr(itemizedPlan.totalPkr)} saved.`
        );
      }
    } catch {
      showToast('Submission Error', 'Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const tabs: { id: 1 | 2 | 3; num: string; label: string }[] = [
    { id: 1, num: '01', label: 'Occasion & Date' },
    { id: 2, num: '02', label: 'Venues & Prices' },
    { id: 3, num: '03', label: 'Total & Confirm' },
  ];

  return (
    <div className="bg-[#FBF7F2] min-h-screen py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-medium text-[#5B1E3F]">Simple Event Planner</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E191B]">
            Plan Your Gathering in Minutes
          </h1>
          <p className="text-sm sm:text-base text-[#5D5358]">
            Pick your occasion, choose a venue and any optional supporting services, and review your complete event total at the end.
          </p>
        </div>

        {submittedResult ? (
          <div className="bg-white rounded-2xl border border-[#E6DDD3] p-8 sm:p-10 space-y-8 max-w-3xl mx-auto">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#2E6F40]/10 text-[#2E6F40] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="font-display text-3xl font-semibold text-[#1E191B]">
                Your Event Request is Confirmed & Saved
              </h2>
              <p className="text-sm sm:text-base text-[#5D5358]">
                Reference Number:{' '}
                <span className="font-semibold text-[#5B1E3F] tabular-nums">
                  {submittedResult.referenceNumber}
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#5D5358]">
                <span>
                  <strong className="text-[#1E191B]">{eventType}</strong> ·{' '}
                  <strong className="text-[#1E191B] tabular-nums">{guestCount} guests</strong> ·{' '}
                  <strong className="text-[#1E191B] tabular-nums">
                    {formatDisplayDate(eventDate)} ({timeSlot})
                  </strong>
                </span>
                <PaymentMethodInline method={paymentMethod} />
              </div>
            </div>

            {/* Final Itemized Receipt */}
            <div className="rounded-2xl bg-[#FBF7F2] border border-[#E6DDD3] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#5B1E3F]">
                <Receipt className="w-4 h-4" aria-hidden="true" />
                Itemized Event Total
              </div>
              <ul className="divide-y divide-[#E6DDD3] text-sm">
                {submittedResult.items.map((item, idx) => (
                  <li key={idx} className="py-2.5 flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium text-[#1E191B]">{item.label}</p>
                      <p className="text-xs text-[#5D5358]">
                        {item.category} · {item.note}
                      </p>
                    </div>
                    <span className="font-semibold text-[#1E191B] tabular-nums shrink-0">
                      {formatPkr(item.pricePkr)}
                    </span>
                  </li>
                ))}
                {ownFood && (
                  <li className="py-2.5 flex items-center justify-between gap-4 text-xs">
                    <span className="font-medium text-[#2E6F40]">Own Food Arranged</span>
                    <span className="font-semibold text-[#2E6F40] tabular-nums">PKR 0</span>
                  </li>
                )}
              </ul>
              <div className="pt-3 border-t border-[#E6DDD3] flex items-baseline justify-between gap-4">
                <span className="text-sm font-semibold text-[#1E191B]">Total Estimated Amount</span>
                <span className="font-display text-2xl font-semibold text-[#5B1E3F] tabular-nums">
                  {formatPkr(submittedResult.totalPkr)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/my-bookings"
                className="px-5 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
              >
                View in My Bookings
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSubmittedResult(null);
                  setActiveTab(1);
                }}
                className="px-5 py-2.5 text-sm font-medium text-[#1E191B] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors"
              >
                Plan Another Event
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Main Tabbed Card */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E6DDD3] overflow-hidden">
              {/* POLISHED ARCHITECTURAL TAB BAR */}
              <div
                role="tablist"
                aria-label="Event planning steps"
                className="grid grid-cols-3 border-b border-[#E6DDD3] bg-[#FBF7F2]"
              >
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  const isCompleted = activeTab > tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleTabSwitch(tab.id)}
                      className={`relative flex items-center justify-center sm:justify-start gap-2.5 px-3 sm:px-6 py-4 text-left transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#5B1E3F] ${
                        isActive
                          ? 'bg-white text-[#5B1E3F] font-semibold after:absolute after:inset-x-0 after:bottom-0 after:h-[2.5px] after:bg-[#5B1E3F]'
                          : isCompleted
                          ? 'text-[#1E191B] hover:bg-white/70 font-medium'
                          : 'text-[#5D5358] hover:text-[#1E191B] hover:bg-white/50 font-medium'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-lg text-xs font-semibold inline-flex items-center justify-center shrink-0 tabular-nums transition-colors ${
                          isActive
                            ? 'bg-[#5B1E3F] text-[#FBF7F2]'
                            : isCompleted
                            ? 'bg-[#2E6F40]/15 text-[#2E6F40]'
                            : 'bg-[#EFE7DD] text-[#5D5358]'
                        }`}
                      >
                        {isCompleted ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : tab.num}
                      </span>
                      <span className="text-xs sm:text-sm truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-6 sm:p-8 space-y-8">
                {/* TAB 1: OCCASION & DATE */}
                {activeTab === 1 && (
                  <div role="tabpanel" className="space-y-6">
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#1E191B] mb-1">
                        What gathering are you planning?
                      </h2>
                      <p className="text-sm text-[#5D5358] mb-4">
                        Select your occasion, date, and guest count—then pick a matching venue.
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {OCCASION_CATEGORIES.map((occ) => (
                          <button
                            key={occ.id}
                            type="button"
                            onClick={() => setEventType(occ.title)}
                            className={`p-3 text-left rounded-xl border transition-colors ${
                              eventType === occ.title
                                ? 'bg-[#5B1E3F] text-[#FBF7F2] border-[#5B1E3F]'
                                : 'bg-[#FBF7F2] text-[#1E191B] border-[#E6DDD3] hover:border-[#5B1E3F]/50'
                            }`}
                          >
                            <span className="text-xs font-semibold block">{occ.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label htmlFor="pl-date" className="block text-xs font-medium text-[#1E191B] mb-1.5">
                          Event Date *
                        </label>
                        <input
                          id="pl-date"
                          type="date"
                          min={getTodayDateString()}
                          value={eventDate}
                          onChange={(e) => {
                            setEventDate(e.target.value);
                            setErrors((prev) => ({ ...prev, eventDate: '' }));
                          }}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl tabular-nums"
                        />
                        {errors.eventDate && <p className="text-xs text-[#B42318] mt-1">{errors.eventDate}</p>}
                      </div>

                      <div>
                        <label htmlFor="pl-slot" className="block text-xs font-medium text-[#1E191B] mb-1.5">
                          Time Slot
                        </label>
                        <select
                          id="pl-slot"
                          value={timeSlot}
                          onChange={(e) => setTimeSlot(e.target.value as TimeSlot)}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl"
                        >
                          {(['Morning', 'Afternoon', 'Evening', 'Full day'] as TimeSlot[]).map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="pl-guests" className="block text-xs font-medium text-[#1E191B] mb-1.5">
                          Estimated Guests *
                        </label>
                        <input
                          id="pl-guests"
                          type="number"
                          min={1}
                          max={3000}
                          value={guestCount}
                          onChange={(e) => {
                            setGuestCount(Number(e.target.value));
                            setErrors((prev) => ({ ...prev, guestCount: '' }));
                          }}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl tabular-nums"
                        />
                        {errors.guestCount && <p className="text-xs text-[#B42318] mt-1">{errors.guestCount}</p>}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-[#5D5358] mb-2">Quick Guest Presets</span>
                      <div className="flex flex-wrap gap-2">
                        {[25, 50, 80, 150, 300].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setGuestCount(preset)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg border tabular-nums transition-colors ${
                              guestCount === preset
                                ? 'bg-[#5B1E3F] text-white border-[#5B1E3F]'
                                : 'bg-[#FBF7F2] text-[#5D5358] border-[#E6DDD3]'
                            }`}
                          >
                            {preset} guests
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-[#E6DDD3] flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => handleTabSwitch(2)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
                      >
                        See Matching Venues & Prices
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 2: VENUES & PRICES + SUPPORTING ADD-ONS */}
                {activeTab === 2 && (
                  <div role="tabpanel" className="space-y-8">
                    {/* Active Gathering & Guest Control Strip */}
                    <div className="p-4 rounded-xl bg-[#FBF7F2] border border-[#E6DDD3] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                      <div className="sm:col-span-5">
                        <label htmlFor="tab2-event" className="block text-[11px] font-medium text-[#5D5358] mb-1">
                          Gathering Type
                        </label>
                        <select
                          id="tab2-event"
                          value={eventType}
                          onChange={(e) => setEventType(e.target.value as OccasionType)}
                          className="w-full px-3 py-2 text-sm font-semibold text-[#1E191B] bg-white border border-[#E6DDD3] rounded-xl"
                        >
                          {OCCASION_CATEGORIES.map((occ) => (
                            <option key={occ.id} value={occ.title}>
                              {occ.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-4">
                        <label htmlFor="tab2-date" className="block text-[11px] font-medium text-[#5D5358] mb-1">
                          Event Date
                        </label>
                        <input
                          id="tab2-date"
                          type="date"
                          min={getTodayDateString()}
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                          className="w-full px-3 py-2 text-sm text-[#1E191B] bg-white border border-[#E6DDD3] rounded-xl tabular-nums"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label htmlFor="tab2-guests" className="block text-[11px] font-medium text-[#5D5358] mb-1">
                          Guests
                        </label>
                        <input
                          id="tab2-guests"
                          type="number"
                          min={1}
                          max={3000}
                          value={guestCount}
                          onChange={(e) => setGuestCount(Math.max(1, Number(e.target.value) || 1))}
                          className="w-full px-3 py-2 text-sm font-semibold text-[#1E191B] bg-white border border-[#E6DDD3] rounded-xl tabular-nums"
                        />
                      </div>
                    </div>

                    {/* SECTION A: VENUES FOR THIS GATHERING WITH PRICES */}
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                          <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
                            Venues for {eventType}
                          </h2>
                          <p className="text-xs sm:text-sm text-[#5D5358] mt-0.5">
                            Pick a venue for{' '}
                            <span className="font-semibold text-[#1E191B] tabular-nums">{guestCount} guests</span> below.
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setShowAllVenues((prev) => !prev)}
                            className="text-xs font-semibold text-[#5B1E3F] hover:underline"
                          >
                            {showAllVenues ? 'Show matching only' : `Show all ${allVenues.length} venues`}
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedVenueId('none')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                              selectedVenueId === 'none'
                                ? 'bg-[#5B1E3F] text-white border-[#5B1E3F]'
                                : 'bg-[#FBF7F2] text-[#5D5358] border-[#E6DDD3] hover:text-[#1E191B]'
                            }`}
                          >
                            Skip venue
                          </button>
                        </div>
                      </div>

                      {errors.selection && (
                        <p className="text-xs text-[#B42318]">{errors.selection}</p>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {matchingVenues.map((venue) => {
                          const isSelected = selectedVenue?.id === venue.id;
                          const calc = calculateProviderPrice(
                            venue,
                            guestCount,
                            isSelected ? selectedVenuePackageId : undefined
                          );
                          return (
                            <div
                              key={venue.id}
                              className={`rounded-2xl border transition-all overflow-hidden flex flex-col justify-between ${
                                isSelected
                                  ? 'bg-[#5B1E3F]/5 border-[#5B1E3F] ring-1 ring-[#5B1E3F]'
                                  : 'bg-[#FBF7F2] border-[#E6DDD3] hover:border-[#5B1E3F]/50'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => handleSelectVenue(venue)}
                                className="text-left p-4 flex items-start gap-3.5 w-full"
                              >
                                <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#EFE7DD] shrink-0">
                                  <MediaImage
                                    src={venue.images[0]?.url}
                                    alt={venue.name}
                                    fallbackTitle={venue.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1 min-w-0 space-y-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <span className="text-[11px] font-semibold text-[#5B1E3F]">
                                      {venue.categoryName}
                                    </span>
                                    {isSelected && (
                                      <span className="w-5 h-5 rounded-md bg-[#5B1E3F] text-white inline-flex items-center justify-center shrink-0">
                                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                      </span>
                                    )}
                                  </div>
                                  <h3 className="font-display text-lg font-semibold text-[#1E191B] leading-snug">
                                    {venue.name}
                                  </h3>
                                  <p className="text-xs text-[#5D5358] line-clamp-2">
                                    {venue.description}
                                  </p>
                                  <div className="pt-1 flex flex-wrap items-baseline justify-between gap-2">
                                    <span className="text-sm font-bold text-[#5B1E3F] tabular-nums">
                                      {formatPkr(calc.amount)}
                                    </span>
                                    <span className="text-[11px] text-[#5D5358] tabular-nums">
                                      {calc.unitNote}
                                    </span>
                                  </div>
                                  {venue.allowsOwnFood && (
                                    <p className="text-[11px] font-medium text-[#2E6F40] inline-flex items-center gap-1 pt-0.5">
                                      <Utensils className="w-3 h-3" aria-hidden="true" />
                                      Own food welcome
                                    </p>
                                  )}
                                </div>
                              </button>

                              {/* Package selector when selected and venue has >1 package */}
                              {isSelected && venue.packages.length > 1 && (
                                <div className="px-4 pb-4 pt-2 border-t border-[#E6DDD3]/80 space-y-1.5">
                                  <label
                                    htmlFor={`pkg-${venue.id}`}
                                    className="block text-[11px] font-medium text-[#5D5358]"
                                  >
                                    Choose Venue Package
                                  </label>
                                  <select
                                    id={`pkg-${venue.id}`}
                                    value={selectedVenuePackageId}
                                    onChange={(e) => setSelectedVenuePackageId(e.target.value)}
                                    className="w-full px-3 py-2 text-xs font-medium bg-white border border-[#E6DDD3] rounded-lg"
                                  >
                                    {venue.packages.map((pkg) => (
                                      <option key={pkg.id} value={pkg.id}>
                                        {pkg.name} — {formatPkr(pkg.pricePkr)}
                                        {pkg.unit === 'per-guest' ? ' / guest' : ''}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* SECTION B: OPTIONAL SUPPORTING SERVICES WITH PRICES */}
                    <div className="pt-6 border-t border-[#E6DDD3] space-y-4">
                      <div>
                        <h3 className="font-display text-xl font-semibold text-[#1E191B]">
                          Optional Supporting Services (Add to Your Total)
                        </h3>
                        <p className="text-xs sm:text-sm text-[#5D5358] mt-0.5">
                          Click any optional supporting service to include it in your event.
                        </p>
                      </div>

                      <label className="flex items-start gap-3 p-4 rounded-xl bg-[#FBF7F2] border border-[#E6DDD3] cursor-pointer hover:border-[#5B1E3F]/50 transition-colors">
                        <input
                          type="checkbox"
                          checked={ownFood}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setOwnFood(checked);
                            if (checked) {
                              setSelectedAddonIds((prev) =>
                                prev.filter(
                                  (id) =>
                                    allProviders.find((p) => p.id === id)?.categorySlug !==
                                    'catering-food'
                                )
                              );
                            }
                          }}
                          className="mt-0.5 w-4 h-4 accent-[#5B1E3F] rounded"
                        />
                        <span className="text-xs leading-relaxed">
                          <span className="text-sm font-semibold text-[#1E191B] block">
                            I will arrange my own food (PKR 0)
                          </span>
                          <span className="text-[#5D5358]">
                            Bring home-cooked dishes or your own outside caterer to any own-food venue.
                          </span>
                        </span>
                      </label>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {supportingProviders.slice(0, 10).map((srv) => {
                          const selected = selectedAddonIds.includes(srv.id);
                          const calc = calculateProviderPrice(srv, guestCount);
                          const cat = SERVICE_CATEGORIES.find((c) => c.slug === srv.categorySlug);
                          return (
                            <button
                              key={srv.id}
                              type="button"
                              onClick={() => toggleAddon(srv)}
                              className={`p-3.5 text-left rounded-xl border transition-all flex items-start gap-3 ${
                                selected
                                  ? 'bg-[#5B1E3F]/5 border-[#5B1E3F] ring-1 ring-[#5B1E3F]'
                                  : 'bg-[#FBF7F2] border-[#E6DDD3] hover:border-[#5B1E3F]/40'
                              }`}
                            >
                              <div
                                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                                  selected
                                    ? 'bg-[#5B1E3F] text-white'
                                    : 'bg-white text-[#5B1E3F] border border-[#E6DDD3]'
                                }`}
                              >
                                <CategoryIcon
                                  name={cat?.iconName || 'Sparkles'}
                                  className="w-4 h-4"
                                />
                              </div>
                              <div className="flex-1 min-w-0 space-y-0.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-medium text-[#5B1E3F] truncate">
                                    {srv.categoryName}
                                  </span>
                                  {selected && <Check className="w-4 h-4 text-[#5B1E3F] shrink-0" />}
                                </div>
                                <p className="text-sm font-semibold text-[#1E191B] line-clamp-1">
                                  {srv.name}
                                </p>
                                <p className="text-xs font-bold text-[#1E191B] tabular-nums">
                                  + {formatPkr(calc.amount)}{' '}
                                  <span className="font-normal text-[#5D5358]">({calc.unitNote})</span>
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-[#E6DDD3] flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveTab(1)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#1E191B] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors"
                      >
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                        Back
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTabSwitch(3)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors tabular-nums"
                      >
                        Review Total ({formatCompactPkr(itemizedPlan.totalPkr)})
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 3: TOTAL BREAKDOWN & CONFIRM */}
                {activeTab === 3 && (
                  <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                    {/* Complete Itemized Total Card */}
                    <div className="rounded-2xl bg-[#FBF7F2] border border-[#E6DDD3] p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2 border-b border-[#E6DDD3] pb-3">
                        <div className="flex items-center gap-2">
                          <Receipt className="w-4 h-4 text-[#5B1E3F]" aria-hidden="true" />
                          <h2 className="font-display text-xl font-semibold text-[#1E191B]">
                            Your Total Event Breakdown
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab(2)}
                          className="text-xs font-semibold text-[#5B1E3F] hover:underline"
                        >
                          Edit Selection
                        </button>
                      </div>

                      <ul className="divide-y divide-[#E6DDD3] text-sm">
                        {itemizedPlan.items.map((item) => (
                          <li key={item.id} className="py-2.5 flex items-start justify-between gap-4">
                            <div>
                              <p className="font-semibold text-[#1E191B]">{item.label}</p>
                              <p className="text-xs text-[#5D5358]">
                                {item.category} · {item.note}
                              </p>
                            </div>
                            <span className="font-semibold text-[#1E191B] tabular-nums shrink-0">
                              {formatPkr(item.pricePkr)}
                            </span>
                          </li>
                        ))}
                        {ownFood && (
                          <li className="py-2.5 flex items-center justify-between gap-4 text-xs">
                            <span className="font-medium text-[#2E6F40]">Own Food Arranged</span>
                            <span className="font-semibold text-[#2E6F40] tabular-nums">PKR 0</span>
                          </li>
                        )}
                      </ul>

                      <div className="pt-3 border-t border-[#E6DDD3] flex items-baseline justify-between gap-4">
                        <div>
                          <span className="text-sm font-semibold text-[#1E191B] block">
                            Estimated Event Total
                          </span>
                          <span className="text-xs text-[#5D5358] tabular-nums">
                            ~{formatPkr(itemizedPlan.perGuestAvg)} per guest for {guestCount} guests
                          </span>
                        </div>
                        <span className="font-display text-2xl sm:text-3xl font-semibold text-[#5B1E3F] tabular-nums">
                          {formatPkr(itemizedPlan.totalPkr)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-display text-xl font-semibold text-[#1E191B]">
                        Contact & Payment Details
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="pl-name" className="block text-xs font-medium text-[#1E191B] mb-1.5">
                            Your Full Name *
                          </label>
                          <input
                            id="pl-name"
                            type="text"
                            value={customerName}
                            onChange={(e) => {
                              setCustomerName(e.target.value);
                              setErrors((prev) => ({ ...prev, customerName: '' }));
                            }}
                            placeholder="e.g. Ayesha Khan"
                            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl"
                          />
                          {errors.customerName && (
                            <p className="text-xs text-[#B42318] mt-1">{errors.customerName}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="pl-phone" className="block text-xs font-medium text-[#1E191B] mb-1.5">
                            Mobile Number *
                          </label>
                          <input
                            id="pl-phone"
                            type="tel"
                            value={customerPhone}
                            onChange={(e) => {
                              setCustomerPhone(e.target.value);
                              setErrors((prev) => ({ ...prev, customerPhone: '' }));
                            }}
                            placeholder="03XX-XXXXXXX"
                            className="w-full px-3.5 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl tabular-nums"
                          />
                          {errors.customerPhone && (
                            <p className="text-xs text-[#B42318] mt-1">{errors.customerPhone}</p>
                          )}
                        </div>
                      </div>

                      <fieldset>
                        <legend className="block text-xs font-medium text-[#1E191B] mb-1.5">
                          Payment Method *
                        </legend>
                        <PaymentMethodSelector
                          name="plannerPaymentMethod"
                          value={paymentMethod}
                          onChange={setPaymentMethod}
                        />
                      </fieldset>

                      <div>
                        <label htmlFor="pl-msg" className="block text-xs font-medium text-[#1E191B] mb-1.5">
                          Additional Preferences (Optional)
                        </label>
                        <textarea
                          id="pl-msg"
                          rows={2}
                          value={additionalMessage}
                          onChange={(e) => setAdditionalMessage(e.target.value)}
                          placeholder="e.g. Private lawn seating for girls gathering, conference projector setup, segregated family dining..."
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="pt-6 border-t border-[#E6DDD3] flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveTab(2)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#1E191B] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors"
                      >
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                        Back
                      </button>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] disabled:opacity-60 rounded-xl transition-colors tabular-nums"
                      >
                        {submitting
                          ? 'Submitting...'
                          : `Submit Event (${formatCompactPkr(itemizedPlan.totalPkr)})`}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Live Total Summary Sidebar */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
              <div className="bg-white rounded-2xl border border-[#E6DDD3] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#E6DDD3] pb-3">
                  <h2 className="font-display text-xl font-semibold text-[#1E191B]">
                    Live Event Total
                  </h2>
                  <Sparkles className="w-4 h-4 text-[#5B1E3F]" aria-hidden="true" />
                </div>

                <dl className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#5D5358]">Gathering</dt>
                    <dd className="font-semibold text-[#1E191B] text-right">{eventType}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#5D5358] inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" /> Date
                    </dt>
                    <dd className="font-medium text-[#1E191B] tabular-nums">
                      {eventDate ? formatDisplayDate(eventDate) : 'Not set'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#5D5358] inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" /> Guests
                    </dt>
                    <dd className="font-medium text-[#1E191B] tabular-nums">{guestCount}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#5D5358]">Payment</dt>
                    <dd>
                      <PaymentMethodInline method={paymentMethod} size="sm" />
                    </dd>
                  </div>
                </dl>

                <div className="pt-3 border-t border-[#E6DDD3] space-y-2">
                  <span className="text-xs font-medium text-[#5D5358] block">
                    Selected Items ({itemizedPlan.items.length})
                  </span>
                  {itemizedPlan.items.length === 0 ? (
                    <p className="text-xs text-[#5D5358]">
                      Select a venue or service to build your total.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {itemizedPlan.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start justify-between gap-2 text-xs"
                        >
                          <span className="text-[#1E191B] font-medium line-clamp-1">
                            {item.label}
                          </span>
                          <span className="font-semibold text-[#1E191B] tabular-nums shrink-0">
                            {formatPkr(item.pricePkr)}
                          </span>
                        </li>
                      ))}
                      {ownFood && (
                        <li className="flex items-center justify-between gap-2 text-xs text-[#2E6F40] font-medium">
                          <span>Own food arranged</span>
                          <span className="tabular-nums">PKR 0</span>
                        </li>
                      )}
                    </ul>
                  )}
                </div>

                <div className="pt-4 border-t border-[#E6DDD3] space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-[#1E191B]">Total Estimate</span>
                    <span className="font-display text-2xl font-semibold text-[#5B1E3F] tabular-nums">
                      {formatPkr(itemizedPlan.totalPkr)}
                    </span>
                  </div>
                  {itemizedPlan.totalPkr > 0 && (
                    <p className="text-[11px] text-[#5D5358] tabular-nums">
                      Approx. {formatPkr(itemizedPlan.perGuestAvg)} per guest · Pay after confirmation
                    </p>
                  )}
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
