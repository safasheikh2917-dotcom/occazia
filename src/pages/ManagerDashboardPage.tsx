import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  CheckCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  PauseCircle,
  PlayCircle,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Utensils,
  X,
  XCircle,
} from 'lucide-react';
import { OCCASION_CATEGORIES } from '../data/categories';
import { useBookingStore } from '../hooks/useBookingStore';
import { usePageMeta } from '../hooks/usePageMeta';
import { useToast } from '../hooks/useToast';
import {
  createCustomProvider,
  deleteCustomProvider,
  getAllProvidersMerged,
  getEffectiveServiceCategories,
  resetCatalogOverrides,
  saveCategoryOverride,
  saveProviderOverride,
} from '../lib/api';
import { formatCompactPkr, formatDisplayDate, formatPkr } from '../lib/utils';
import {
  isOwnerAuthenticated,
  lockOwnerDesk,
  OWNER_AUTH_EVENT,
  updateOwnerPin,
  verifyOwnerPin,
} from '../lib/ownerAuth';
import {
  Booking,
  BookingStatus,
  Inquiry,
  OccasionType,
  Provider,
  ServiceCategory,
  ServiceCategorySlug,
} from '../types';
import { MediaImage } from '../components/MediaImage';
import { PaymentMethodInline } from '../components/PaymentMethodBadge';

function BookingStatusBadge({ status }: { status: BookingStatus }) {
  if (status === 'Done') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#5B1E3F]/10 text-[#5B1E3F] border border-[#5B1E3F]/25">
        <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
        Done
      </span>
    );
  }
  if (status === 'Confirmed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#2E6F40]/10 text-[#2E6F40] border border-[#2E6F40]/20">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        Confirmed
      </span>
    );
  }
  if (status === 'Cancelled') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#B42318]/10 text-[#B42318] border border-[#B42318]/20">
        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
        Cancelled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#9A5B13]/10 text-[#8A4F0B] border border-[#9A5B13]/25">
      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
      Pending Review
    </span>
  );
}

function InquiryStatusBadge({ status }: { status: Inquiry['status'] }) {
  if (status === 'Done') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#5B1E3F]/10 text-[#5B1E3F] border border-[#5B1E3F]/25">
        Done
      </span>
    );
  }
  if (status === 'Confirmed') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#2E6F40]/10 text-[#2E6F40] border border-[#2E6F40]/20">
        Confirmed
      </span>
    );
  }
  if (status === 'Reviewed') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#F4EDE4] text-[#1E191B] border border-[#E6DDD3]">
        Reviewed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#9A5B13]/10 text-[#8A4F0B] border border-[#9A5B13]/25">
      Submitted
    </span>
  );
}

type ListingFormState = {
  id?: string;
  name: string;
  categorySlug: ServiceCategorySlug;
  area: string;
  address: string;
  description: string;
  startingPricePkr: number;
  maxPricePkr: number;
  priceUnitLabel: string;
  contactPhone: string;
  eventTypes: OccasionType[];
  servicesText: string;
  allowsOwnFood: boolean;
  featured: boolean;
  isPaused: boolean;
};

export function ManagerDashboardPage() {
  usePageMeta({
    title: 'Manager & Owner Portal — Bookings, Listings & Categories',
    description:
      'Review all Occazia.pk customer booking requests, confirm venues and services, track Cash, EasyPaisa, or JazzCash payments, mark completed events Done, and update all listings and categories.',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const initialTabParam = searchParams.get('tab');
  const activeTab: 'bookings' | 'inquiries' | 'listings' =
    initialTabParam === 'inquiries'
      ? 'inquiries'
      : initialTabParam === 'listings'
      ? 'listings'
      : 'bookings';

  const setActiveTab = (tab: 'bookings' | 'inquiries' | 'listings') => {
    const next = new URLSearchParams(searchParams);
    if (tab === 'bookings') {
      next.delete('tab');
    } else {
      next.set('tab', tab);
    }
    setSearchParams(next, { replace: true });
  };

  const { bookings, inquiries, loading, changeBookingStatus, changeInquiryStatus } =
    useBookingStore();
  const { showToast } = useToast();

  const [ownerUnlocked, setOwnerUnlocked] = useState<boolean>(() => isOwnerAuthenticated());
  const [pinInput, setPinInput] = useState('');
  const [showPinInput, setShowPinInput] = useState(false);
  const [pinError, setPinError] = useState('');
  const [showPinSettings, setShowPinSettings] = useState(false);
  const [currentPinField, setCurrentPinField] = useState('');
  const [newPinField, setNewPinField] = useState('');

  useEffect(() => {
    const syncAuth = () => setOwnerUnlocked(isOwnerAuthenticated());
    window.addEventListener(OWNER_AUTH_EVENT, syncAuth);
    return () => window.removeEventListener(OWNER_AUTH_EVENT, syncAuth);
  }, []);

  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [managerNoteInput, setManagerNoteInput] = useState('');

  const [reviewInquiry, setReviewInquiry] = useState<Inquiry | null>(null);
  const [inquiryNoteInput, setInquiryNoteInput] = useState('');

  // Catalog (Listings & Categories) State
  const [catalogListings, setCatalogListings] = useState<Provider[]>(() =>
    getAllProvidersMerged(true)
  );
  const [serviceCategories, setServiceCategories] = useState<ServiceCategory[]>(() =>
    getEffectiveServiceCategories()
  );
  const [listingCategoryFilter, setListingCategoryFilter] = useState<ServiceCategorySlug | 'all'>(
    'all'
  );
  const [listingSearch, setListingSearch] = useState('');
  const [editingListing, setEditingListing] = useState<ListingFormState | null>(null);
  const [editingCategory, setEditingCategory] = useState<ServiceCategory | null>(null);

  const refreshCatalog = () => {
    setCatalogListings(getAllProvidersMerged(true));
    setServiceCategories(getEffectiveServiceCategories());
  };

  useEffect(() => {
    const handleSync = () => refreshCatalog();
    window.addEventListener('occazia-store-updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('occazia-store-updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const counts = useMemo(() => {
    return {
      pending: bookings.filter((b) => b.status === 'Pending').length,
      confirmed: bookings.filter((b) => b.status === 'Confirmed').length,
      done: bookings.filter((b) => b.status === 'Done').length,
      inquiries: inquiries.length,
      activeListings: catalogListings.filter((p) => !p.isPaused).length,
      totalListings: catalogListings.length,
    };
  }, [bookings, inquiries, catalogListings]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
      const matchesQuery =
        !q ||
        b.referenceNumber.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerPhone.toLowerCase().includes(q) ||
        b.targetName.toLowerCase().includes(q) ||
        b.targetCategory.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [bookings, statusFilter, searchQuery]);

  const filteredListings = useMemo(() => {
    const q = listingSearch.trim().toLowerCase();
    return catalogListings.filter((p) => {
      const matchesCat =
        listingCategoryFilter === 'all' || p.categorySlug === listingCategoryFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [catalogListings, listingCategoryFilter, listingSearch]);

  const openBookingModal = (bk: Booking) => {
    setReviewBooking(bk);
    setManagerNoteInput(bk.managerNote || '');
  };

  const openInquiryModal = (inq: Inquiry) => {
    setReviewInquiry(inq);
    setInquiryNoteInput(inq.managerNote || '');
  };

  const handleBookingUpdate = async (
    bk: Booking,
    nextStatus: BookingStatus,
    note?: string
  ) => {
    const trimmed = note !== undefined ? note.trim() : bk.managerNote;
    await changeBookingStatus(bk.id, nextStatus, trimmed);
    if (reviewBooking?.id === bk.id) {
      setReviewBooking({ ...bk, status: nextStatus, managerNote: trimmed });
    }
    const labelMap: Record<BookingStatus, string> = {
      Pending: 'Moved back to Pending',
      Confirmed: 'Confirmed for Customer',
      Done: 'Marked as Done',
      Cancelled: 'Booking Cancelled',
    };
    showToast(labelMap[nextStatus], `${bk.referenceNumber} (${bk.targetName}) updated.`);
  };

  const handleInquiryUpdate = async (
    inq: Inquiry,
    nextStatus: Inquiry['status'],
    note?: string
  ) => {
    const trimmed = note !== undefined ? note.trim() : inq.managerNote;
    await changeInquiryStatus(inq.id, nextStatus, trimmed);
    if (reviewInquiry?.id === inq.id) {
      setReviewInquiry({ ...inq, status: nextStatus, managerNote: trimmed });
    }
    showToast(`Inquiry ${nextStatus}`, `${inq.referenceNumber} updated for ${inq.customerName}.`);
  };

  const openEditListing = (p: Provider) => {
    setEditingListing({
      id: p.id,
      name: p.name,
      categorySlug: p.categorySlug,
      area: p.area,
      address: p.address,
      description: p.description,
      startingPricePkr: p.startingPricePkr,
      maxPricePkr: p.maxPricePkr,
      priceUnitLabel: p.priceUnitLabel,
      contactPhone: p.contactPhone,
      eventTypes: p.eventTypes,
      servicesText: p.servicesOffered.join(', '),
      allowsOwnFood: Boolean(p.allowsOwnFood),
      featured: Boolean(p.featured),
      isPaused: Boolean(p.isPaused),
    });
  };

  const openNewListing = () => {
    setEditingListing({
      name: '',
      categorySlug: listingCategoryFilter !== 'all' ? listingCategoryFilter : 'farmhouses-resorts',
      area: '',
      address: '',
      description: '',
      startingPricePkr: 50000,
      maxPricePkr: 150000,
      priceUnitLabel: 'per event',
      contactPhone: '0300-0000000',
      eventTypes: ['Family Gatherings', 'Picnics & Outdoor Events'],
      servicesText: 'Custom Package, Dedicated Setup',
      allowsOwnFood: false,
      featured: true,
      isPaused: false,
    });
  };

  const handleSaveListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingListing || !editingListing.name.trim()) {
      showToast('Name required', 'Please enter a listing name.', 'error');
      return;
    }

    const servicesList = editingListing.servicesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingListing.id) {
      const cat = serviceCategories.find((c) => c.slug === editingListing.categorySlug);
      saveProviderOverride(editingListing.id, {
        name: editingListing.name.trim(),
        categorySlug: editingListing.categorySlug,
        categoryName: cat?.name || 'Event Services',
        area: editingListing.area,
        address: editingListing.address.trim(),
        description: editingListing.description.trim(),
        startingPricePkr: Math.max(0, Number(editingListing.startingPricePkr) || 0),
        maxPricePkr: Math.max(
          Number(editingListing.startingPricePkr) || 0,
          Number(editingListing.maxPricePkr) || 0
        ),
        priceUnitLabel: editingListing.priceUnitLabel.trim() || 'per event',
        contactPhone: editingListing.contactPhone.trim(),
        eventTypes:
          editingListing.eventTypes.length > 0 ? editingListing.eventTypes : ['Family Gatherings'],
        servicesOffered: servicesList.length > 0 ? servicesList : ['Custom Event Service'],
        allowsOwnFood: editingListing.allowsOwnFood,
        featured: editingListing.featured,
        isPaused: editingListing.isPaused,
      });
      showToast('Listing Updated', `${editingListing.name.trim()} changes saved.`);
    } else {
      const created = createCustomProvider({
        name: editingListing.name.trim(),
        categorySlug: editingListing.categorySlug,
        area: editingListing.area,
        address: editingListing.address.trim(),
        description:
          editingListing.description.trim() ||
          `Verified ${editingListing.name.trim()} event listing.`,
        startingPricePkr: Math.max(0, Number(editingListing.startingPricePkr) || 0),
        maxPricePkr: Math.max(0, Number(editingListing.maxPricePkr) || 0),
        priceUnitLabel: editingListing.priceUnitLabel.trim() || 'per event',
        eventTypes: editingListing.eventTypes,
        servicesOffered: servicesList,
        contactPhone: editingListing.contactPhone.trim(),
        allowsOwnFood: editingListing.allowsOwnFood,
        featured: editingListing.featured,
      });
      showToast('New Listing Added', `${created.name} is now live in ${created.categoryName}.`);
    }

    refreshCatalog();
    setEditingListing(null);
  };

  const handleToggleListingField = (
    p: Provider,
    field: 'isPaused' | 'allowsOwnFood' | 'featured',
    nextVal: boolean
  ) => {
    saveProviderOverride(p.id, { [field]: nextVal });
    refreshCatalog();
    const msg =
      field === 'isPaused'
        ? nextVal
          ? `${p.name} paused from public listings.`
          : `${p.name} is now active.`
        : field === 'allowsOwnFood'
        ? `${p.name}: Own Food ${nextVal ? 'Enabled' : 'Disabled'}.`
        : `${p.name}: ${nextVal ? 'Added to Featured' : 'Removed from Featured'}.`;
    showToast('Listing Updated', msg);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !editingCategory.name.trim()) return;
    saveCategoryOverride(editingCategory.slug, {
      name: editingCategory.name.trim(),
      shortName: editingCategory.shortName.trim() || editingCategory.name.trim(),
      description: editingCategory.description.trim(),
    });
    refreshCatalog();
    showToast('Category Updated', `${editingCategory.name.trim()} updated everywhere.`);
    setEditingCategory(null);
  };

  const handleResetCatalog = () => {
    resetCatalogOverrides();
    refreshCatalog();
    showToast('Catalog Reset', 'All listings and categories restored to defaults.');
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyOwnerPin(pinInput)) {
      setPinError('Incorrect owner passcode. Access denied.');
      showToast('Access Denied', 'Incorrect owner passcode.', 'error');
      return;
    }
    setPinInput('');
    setPinError('');
    setOwnerUnlocked(true);
    showToast('Owner Desk Unlocked', 'Welcome back to the Occazia.pk Owner Portal.');
  };

  const handleLockDesk = () => {
    lockOwnerDesk();
    setOwnerUnlocked(false);
    setShowPinSettings(false);
    showToast('Desk Locked', 'Manager Desk has been locked for visitors.');
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateOwnerPin(currentPinField, newPinField);
    if (!res.ok) {
      showToast('Could not update PIN', res.error || 'Try again.', 'error');
      return;
    }
    setCurrentPinField('');
    setNewPinField('');
    setShowPinSettings(false);
    showToast('Owner PIN Updated', 'Your new owner passcode is saved on this browser.');
  };

  if (!ownerUnlocked) {
    return (
      <div className="bg-[#FBF7F2] min-h-[75vh] flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#E6DDD3] p-8 space-y-6 shadow-sm">
          <div className="text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#5B1E3F]/10 text-[#5B1E3F] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="text-xs font-semibold text-[#5B1E3F]">Owner-Only Portal</p>
            <h1 className="font-display text-3xl font-semibold text-[#1E191B]">
              Manager Desk Locked
            </h1>
            <p className="text-sm text-[#5D5358] leading-relaxed">
              This desk is restricted to the Occazia.pk owner for managing bookings, payments, and listings. Visitors can browse venues or view their own requests under My Bookings.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label htmlFor="owner-pin-input" className="block text-xs font-medium text-[#1E191B] mb-1.5">
                Owner Passcode *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#5D5358] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="owner-pin-input"
                  type={showPinInput ? 'text' : 'password'}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError('');
                  }}
                  placeholder="Enter owner passcode"
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
                />
                <button
                  type="button"
                  onClick={() => setShowPinInput((prev) => !prev)}
                  aria-label={showPinInput ? 'Hide passcode' : 'Show passcode'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5D5358] hover:text-[#1E191B]"
                >
                  {showPinInput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {pinError && <p className="text-xs text-[#B42318] mt-1.5">{pinError}</p>}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
            >
              <KeyRound className="w-4 h-4" aria-hidden="true" />
              Unlock Owner Desk
            </button>
          </form>

          <div className="pt-4 border-t border-[#E6DDD3] flex items-center justify-between gap-3 text-xs">
            <Link to="/" className="font-medium text-[#5D5358] hover:text-[#1E191B]">
              Back to Home
            </Link>
            <Link to="/my-bookings" className="font-semibold text-[#5B1E3F] hover:underline">
              Customer My Bookings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FBF7F2] min-h-screen py-10 lg:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#5B1E3F]">Owner & Manager Portal</p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E191B]">
              Manager Booking & Catalog Desk
            </h1>
            <p className="text-sm text-[#5D5358] max-w-2xl">
              Confirm bookings, check Cash / EasyPaisa / JazzCash preferences, mark completed events Done, and update any listing or category option across Occazia.pk.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowPinSettings((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-[#1E191B] bg-white hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors whitespace-nowrap"
            >
              <KeyRound className="w-4 h-4 text-[#5B1E3F]" aria-hidden="true" />
              Change PIN
            </button>
            <button
              type="button"
              onClick={handleLockDesk}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Lock Desk
            </button>
          </div>
        </div>

        {showPinSettings && (
          <form
            onSubmit={handleSaveNewPin}
            className="bg-white rounded-2xl border border-[#E6DDD3] p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4">
              <label htmlFor="cur-pin" className="block text-xs font-medium text-[#1E191B] mb-1">
                Current Owner PIN
              </label>
              <input
                id="cur-pin"
                type="password"
                value={currentPinField}
                onChange={(e) => setCurrentPinField(e.target.value)}
                placeholder="Current PIN"
                className="w-full px-3.5 py-2 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl"
              />
            </div>
            <div className="sm:col-span-4">
              <label htmlFor="new-pin" className="block text-xs font-medium text-[#1E191B] mb-1">
                New Owner PIN (min 4 chars)
              </label>
              <input
                id="new-pin"
                type="password"
                value={newPinField}
                onChange={(e) => setNewPinField(e.target.value)}
                placeholder="New PIN"
                className="w-full px-3.5 py-2 text-sm bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl"
              />
            </div>
            <div className="sm:col-span-4 flex items-center gap-2">
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
              >
                Save PIN
              </button>
              <button
                type="button"
                onClick={() => setShowPinSettings(false)}
                className="px-3 py-2 text-sm font-medium text-[#5D5358] hover:text-[#1E191B]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Summary Counters */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-[#E6DDD3] p-5">
            <p className="text-xs text-[#5D5358]">Pending Review</p>
            <p className="font-display text-3xl font-semibold text-[#8A4F0B] mt-1 tabular-nums">
              {counts.pending}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E6DDD3] p-5">
            <p className="text-xs text-[#5D5358]">Confirmed for Customer</p>
            <p className="font-display text-3xl font-semibold text-[#2E6F40] mt-1 tabular-nums">
              {counts.confirmed}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E6DDD3] p-5">
            <p className="text-xs text-[#5D5358]">Done / Completed</p>
            <p className="font-display text-3xl font-semibold text-[#5B1E3F] mt-1 tabular-nums">
              {counts.done}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E6DDD3] p-5">
            <p className="text-xs text-[#5D5358]">Active Listings</p>
            <p className="font-display text-3xl font-semibold text-[#1E191B] mt-1 tabular-nums">
              {counts.activeListings}{' '}
              <span className="text-sm font-sans font-normal text-[#5D5358]">
                / {counts.totalListings}
              </span>
            </p>
          </div>
        </div>

        {/* Main Section Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-[#E6DDD3] rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors tabular-nums ${
                activeTab === 'bookings'
                  ? 'bg-[#5B1E3F] text-[#FBF7F2]'
                  : 'text-[#5D5358] hover:text-[#1E191B]'
              }`}
            >
              Bookings ({bookings.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('inquiries')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors tabular-nums ${
                activeTab === 'inquiries'
                  ? 'bg-[#5B1E3F] text-[#FBF7F2]'
                  : 'text-[#5D5358] hover:text-[#1E191B]'
              }`}
            >
              Plans & Inquiries ({inquiries.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('listings')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors tabular-nums ${
                activeTab === 'listings'
                  ? 'bg-[#5B1E3F] text-[#FBF7F2]'
                  : 'text-[#5D5358] hover:text-[#1E191B]'
              }`}
            >
              All Listings & Categories ({catalogListings.length})
            </button>
          </div>

          {activeTab === 'bookings' && (
            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-[#5D5358] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search customer, ref, or listing..."
                aria-label="Search bookings"
                className="w-full pl-10 pr-3.5 py-2 text-sm bg-white border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
              />
            </div>
          )}
        </div>

        {activeTab === 'bookings' && (
          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Pending', 'Confirmed', 'Done', 'Cancelled'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                  statusFilter === status
                    ? 'bg-[#5B1E3F] text-[#FBF7F2] border-[#5B1E3F]'
                    : 'bg-white text-[#5D5358] border-[#E6DDD3] hover:text-[#1E191B]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        )}

        {loading && activeTab !== 'listings' ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2].map((i) => (
              <div key={i} className="h-36 bg-white rounded-2xl border border-[#E6DDD3]" />
            ))}
          </div>
        ) : activeTab === 'bookings' ? (
          filteredBookings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E6DDD3] p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F4EDE4] text-[#5B1E3F] flex items-center justify-center mx-auto">
                <ClipboardCheck className="w-6 h-6" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
                {bookings.length === 0 ? 'No customer bookings yet' : 'No matching bookings'}
              </h2>
              <p className="text-sm text-[#5D5358] max-w-md mx-auto">
                {bookings.length === 0
                  ? 'Whenever a customer submits a booking request for a service, farmhouse, or restaurant, it appears here for you to confirm and mark Done.'
                  : 'Try clearing your search or switching the status filter.'}
              </p>
              {bookings.length === 0 && (
                <Link
                  to="/explore-services"
                  className="inline-flex px-5 py-2.5 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
                >
                  Browse Listings to Test Booking
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((bk) => (
                <article
                  key={bk.id}
                  className="bg-white rounded-2xl border border-[#E6DDD3] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-xs font-semibold text-[#5B1E3F] tabular-nums">
                          {bk.referenceNumber}
                        </span>
                        <BookingStatusBadge status={bk.status} />
                        <span className="text-xs text-[#5D5358]">{bk.targetCategory}</span>
                      </div>

                      <h2 className="font-display text-xl font-semibold text-[#1E191B]">
                        {bk.targetName}
                      </h2>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[#5D5358]">
                        <span className="font-medium text-[#1E191B]">
                          Customer: {bk.customerName} ({bk.customerPhone})
                        </span>
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-[#5B1E3F]" aria-hidden="true" />
                          {formatDisplayDate(bk.eventDate)} · {bk.timeSlot}
                        </span>
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Users className="w-3.5 h-3.5 text-[#5B1E3F]" aria-hidden="true" />
                          {bk.guestCount} guests
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          {bk.eventType}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5D5358]">
                        <PaymentMethodInline
                          method={bk.paymentMethod}
                          note={bk.paymentAccountNote}
                        />
                        {bk.packageName && <span>Option: {bk.packageName}</span>}
                        {bk.foodArrangement === 'own-food' && (
                          <span className="font-medium text-[#2E6F40]">· Own Food Arranged</span>
                        )}
                      </div>

                      {bk.managerNote && (
                        <p className="text-xs text-[#5B1E3F] bg-[#5B1E3F]/5 border border-[#5B1E3F]/15 rounded-lg px-3 py-2">
                          <strong>Manager Note:</strong> {bk.managerNote}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-[#E6DDD3] shrink-0">
                      <div className="lg:text-right">
                        <span className="text-xs text-[#5D5358] block">Estimated Total</span>
                        <span className="text-xl font-display font-semibold text-[#5B1E3F] tabular-nums">
                          {formatPkr(bk.estimatedPricePkr)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openBookingModal(bk)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1E191B] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          Manage / Note
                        </button>

                        {bk.status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => handleBookingUpdate(bk, 'Confirmed')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2E6F40] hover:bg-[#235732] rounded-xl transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Confirm for Customer
                          </button>
                        )}

                        {bk.status === 'Confirmed' && (
                          <button
                            type="button"
                            onClick={() => handleBookingUpdate(bk, 'Done')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
                          >
                            <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            Mark Done
                          </button>
                        )}

                        {bk.status !== 'Cancelled' && bk.status !== 'Done' && (
                          <button
                            type="button"
                            onClick={() => handleBookingUpdate(bk, 'Cancelled')}
                            className="px-3 py-2 text-xs font-medium text-[#B42318] bg-[#FFF5F4] hover:bg-[#FDE8E6] border border-[#E8B4AE] rounded-xl transition-colors"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )
        ) : activeTab === 'inquiries' ? (
          inquiries.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E6DDD3] p-12 text-center space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#1E191B]">
                No occasion plans or inquiries yet
              </h2>
              <p className="text-sm text-[#5D5358] max-w-md mx-auto">
                Inquiries and multi-service occasion plans submitted by customers will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {inquiries.map((inq) => (
                <article
                  key={inq.id}
                  className="bg-white rounded-2xl border border-[#E6DDD3] p-5 sm:p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-semibold text-[#5B1E3F] tabular-nums">
                        {inq.referenceNumber}
                      </span>
                      <InquiryStatusBadge status={inq.status} />
                      <span className="text-xs px-2.5 py-0.5 rounded-lg bg-[#F4EDE4] text-[#1E191B] font-medium">
                        {inq.targetType === 'planner' ? 'Occasion Plan' : 'Direct Inquiry'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openInquiryModal(inq)}
                        className="px-3 py-1.5 text-xs font-medium text-[#1E191B] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl"
                      >
                        Add Note
                      </button>
                      {inq.status !== 'Confirmed' && inq.status !== 'Done' && (
                        <button
                          type="button"
                          onClick={() => handleInquiryUpdate(inq, 'Confirmed')}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-[#2E6F40] hover:bg-[#235732] rounded-xl"
                        >
                          Confirm Plan
                        </button>
                      )}
                      {inq.status !== 'Done' && (
                        <button
                          type="button"
                          onClick={() => handleInquiryUpdate(inq, 'Done')}
                          className="px-3 py-1.5 text-xs font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl"
                        >
                          Mark Done
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#1E191B]">
                      {inq.targetName}
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5D5358] mt-1">
                      <span>
                        Customer: <strong className="text-[#1E191B]">{inq.customerName}</strong> (
                        <span className="tabular-nums">{inq.customerPhone}</span>) · {inq.eventType}
                        {inq.eventDate ? ` · ${formatDisplayDate(inq.eventDate)}` : ''}
                        {inq.guestCount ? ` · ${inq.guestCount} guests` : ''}
                        {inq.ownFood ? ' · Own Food' : ''}
                      </span>
                      {inq.paymentMethod && <PaymentMethodInline method={inq.paymentMethod} />}
                    </div>
                  </div>

                  <p className="text-sm text-[#5D5358] bg-[#FBF7F2] p-3.5 rounded-xl border border-[#E6DDD3] flex items-start gap-2">
                    <MessageSquare className="w-4 h-4 text-[#5B1E3F] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{inq.message}</span>
                  </p>

                  {inq.managerNote && (
                    <p className="text-xs text-[#5B1E3F] bg-[#5B1E3F]/5 border border-[#5B1E3F]/15 rounded-lg px-3 py-2">
                      <strong>Manager Note:</strong> {inq.managerNote}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )
        ) : (
          /* ALL LISTINGS & CATEGORIES TAB */
          <div className="space-y-8">
            {/* Categories Management Strip */}
            <section className="bg-white rounded-2xl border border-[#E6DDD3] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#1E191B]">
                    All Service Categories ({serviceCategories.length})
                  </h2>
                  <p className="text-xs text-[#5D5358] mt-0.5">
                    Click any category to filter listings below, or edit category titles and descriptions across the site.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetCatalog}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5D5358] hover:text-[#1E191B] bg-[#FBF7F2] border border-[#E6DDD3] rounded-xl transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reset Demo Changes
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {serviceCategories.map((cat) => {
                  const catListings = catalogListings.filter((p) => p.categorySlug === cat.slug);
                  const activeInCat = catListings.filter((p) => !p.isPaused).length;
                  const isSelected = listingCategoryFilter === cat.slug;
                  return (
                    <div
                      key={cat.slug}
                      className={`p-3.5 rounded-xl border transition-colors flex flex-col justify-between gap-2 ${
                        isSelected
                          ? 'bg-[#5B1E3F]/5 border-[#5B1E3F]'
                          : 'bg-[#FBF7F2] border-[#E6DDD3]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setListingCategoryFilter(isSelected ? 'all' : cat.slug)
                          }
                          className="text-left group flex-1"
                        >
                          <p className="text-sm font-semibold text-[#1E191B] group-hover:text-[#5B1E3F]">
                            {cat.name}
                          </p>
                          <p className="text-[11px] text-[#5D5358] mt-0.5 tabular-nums">
                            {activeInCat} active · {catListings.length} total
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategory({ ...cat })}
                          aria-label={`Edit ${cat.name} category`}
                          className="p-1.5 rounded-lg text-[#5B1E3F] bg-white border border-[#E6DDD3] hover:bg-[#F4EDE4] transition-colors shrink-0"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-[#5D5358] line-clamp-2">{cat.description}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* All Listings Controls & List */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setListingCategoryFilter('all')}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors tabular-nums ${
                      listingCategoryFilter === 'all'
                        ? 'bg-[#5B1E3F] text-[#FBF7F2] border-[#5B1E3F]'
                        : 'bg-white text-[#5D5358] border-[#E6DDD3] hover:text-[#1E191B]'
                    }`}
                  >
                    All Categories ({catalogListings.length})
                  </button>
                  <div className="relative w-full sm:w-64">
                    <Search
                      className="w-4 h-4 text-[#5D5358] absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={listingSearch}
                      onChange={(e) => setListingSearch(e.target.value)}
                      placeholder="Filter listings by name or category..."
                      className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={openNewListing}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Add New Listing
                </button>
              </div>

              <div className="space-y-3">
                {filteredListings.map((p) => (
                  <article
                    key={p.id}
                    className={`bg-white rounded-2xl border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                      p.isPaused ? 'border-[#E6DDD3] opacity-75' : 'border-[#E6DDD3]'
                    }`}
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#F4EDE4] border border-[#E6DDD3] shrink-0">
                        <MediaImage
                          src={p.images[0]?.url}
                          alt={p.name}
                          fallbackTitle={p.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#F4EDE4] text-[#5B1E3F] rounded-md">
                            {p.categoryName}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[11px] font-semibold rounded-md ${
                              p.isPaused
                                ? 'bg-[#B42318]/10 text-[#B42318]'
                                : 'bg-[#2E6F40]/10 text-[#2E6F40]'
                            }`}
                          >
                            {p.isPaused ? 'Paused' : 'Active'}
                          </span>
                          {p.featured && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[#F28B6B]/25 text-[#5B1E3F] rounded-md">
                              <Sparkles className="w-3 h-3" aria-hidden="true" />
                              Featured
                            </span>
                          )}
                          {p.allowsOwnFood && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[#2E6F40]/10 text-[#2E6F40] rounded-md">
                              <Utensils className="w-3 h-3" aria-hidden="true" />
                              Own Food Welcome
                            </span>
                          )}
                        </div>

                        <h3 className="font-display text-lg font-semibold text-[#1E191B] truncate">
                          {p.name}
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5D5358]">
                          <span className="font-semibold text-[#1E191B] tabular-nums">
                            {formatCompactPkr(p.startingPricePkr)} {p.priceUnitLabel}
                          </span>
                          <span className="truncate">
                            Occasions: {p.eventTypes.join(', ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[#E6DDD3]">
                      <button
                        type="button"
                        onClick={() => openEditListing(p)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        Edit Options
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleToggleListingField(p, 'allowsOwnFood', !p.allowsOwnFood)
                        }
                        className={`px-3 py-2 text-xs font-medium rounded-xl border transition-colors ${
                          p.allowsOwnFood
                            ? 'bg-[#2E6F40]/10 text-[#2E6F40] border-[#2E6F40]/30'
                            : 'bg-[#FBF7F2] text-[#5D5358] border-[#E6DDD3] hover:text-[#1E191B]'
                        }`}
                      >
                        Own Food: {p.allowsOwnFood ? 'On' : 'Off'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleListingField(p, 'isPaused', !p.isPaused)}
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#1E191B] bg-[#FBF7F2] hover:bg-[#F4EDE4] border border-[#E6DDD3] rounded-xl transition-colors"
                      >
                        {p.isPaused ? (
                          <>
                            <PlayCircle className="w-3.5 h-3.5 text-[#2E6F40]" aria-hidden="true" />
                            Activate
                          </>
                        ) : (
                          <>
                            <PauseCircle className="w-3.5 h-3.5 text-[#8A4F0B]" aria-hidden="true" />
                            Pause
                          </>
                        )}
                      </button>

                      {!p.isSampleListing && (
                        <button
                          type="button"
                          onClick={() => {
                            deleteCustomProvider(p.id);
                            refreshCatalog();
                            showToast('Listing Deleted', `${p.name} removed.`);
                          }}
                          aria-label={`Delete ${p.name}`}
                          className="p-2 text-[#B42318] bg-[#FFF5F4] hover:bg-[#FDE8E6] border border-[#E8B4AE] rounded-xl transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Manage Booking Modal */}
      {reviewBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mgr-bk-title"
          onClick={() => setReviewBooking(null)}
        >
          <div
            className="w-full max-w-lg bg-[#FBF7F2] rounded-2xl border border-[#E6DDD3] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-white border-b border-[#E6DDD3] flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#5B1E3F] tabular-nums">
                  {reviewBooking.referenceNumber}
                </p>
                <h2 id="mgr-bk-title" className="font-display text-xl font-semibold text-[#1E191B]">
                  {reviewBooking.targetName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReviewBooking(null)}
                aria-label="Close manager modal"
                className="p-2 rounded-xl text-[#5D5358] hover:text-[#1E191B] hover:bg-[#F4EDE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#5D5358]">Booking Status</span>
                <BookingStatusBadge status={reviewBooking.status} />
              </div>

              <dl className="grid grid-cols-2 gap-3 bg-white p-4 rounded-xl border border-[#E6DDD3]">
                <div>
                  <dt className="text-xs text-[#5D5358]">Customer</dt>
                  <dd className="font-medium text-[#1E191B]">{reviewBooking.customerName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5D5358]">Mobile</dt>
                  <dd className="font-medium text-[#1E191B] tabular-nums">
                    {reviewBooking.customerPhone}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5D5358]">Date & Slot</dt>
                  <dd className="font-medium text-[#1E191B] tabular-nums">
                    {formatDisplayDate(reviewBooking.eventDate)} · {reviewBooking.timeSlot}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5D5358]">Payment Method</dt>
                  <dd className="font-medium text-[#5B1E3F]">
                    {reviewBooking.paymentMethod || 'Cash'}
                  </dd>
                </div>
                {reviewBooking.paymentAccountNote && (
                  <div className="col-span-2">
                    <dt className="text-xs text-[#5D5358]">Customer Wallet Number</dt>
                    <dd className="font-medium text-[#1E191B] tabular-nums">
                      {reviewBooking.paymentAccountNote}
                    </dd>
                  </div>
                )}
              </dl>

              <div>
                <label
                  htmlFor="mgr-note"
                  className="block text-xs font-medium text-[#1E191B] mb-1.5"
                >
                  Confirmation / Payment Note for Customer
                </label>
                <textarea
                  id="mgr-note"
                  rows={3}
                  value={managerNoteInput}
                  onChange={(e) => setManagerNoteInput(e.target.value)}
                  placeholder="e.g. Venue confirmed for your date. Please send advance via EasyPaisa 0300-XXXXXXX or pay cash at arrival."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6DDD3] rounded-xl focus:outline-none focus:border-[#5B1E3F]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    handleBookingUpdate(reviewBooking, 'Confirmed', managerNoteInput);
                    setReviewBooking(null);
                  }}
                  className="flex-1 px-4 py-2.5 text-xs font-semibold text-white bg-[#2E6F40] hover:bg-[#235732] rounded-xl transition-colors"
                >
                  Confirm for Customer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleBookingUpdate(reviewBooking, 'Done', managerNoteInput);
                    setReviewBooking(null);
                  }}
                  className="flex-1 px-4 py-2.5 text-xs font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
                >
                  Mark Done
                </button>
                {reviewBooking.status !== 'Cancelled' && (
                  <button
                    type="button"
                    onClick={() => {
                      handleBookingUpdate(reviewBooking, 'Cancelled', managerNoteInput);
                      setReviewBooking(null);
                    }}
                    className="px-4 py-2.5 text-xs font-medium text-[#B42318] bg-[#FFF5F4] hover:bg-[#FDE8E6] border border-[#E8B4AE] rounded-xl"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manage Inquiry Modal */}
      {reviewInquiry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setReviewInquiry(null)}
        >
          <div
            className="w-full max-w-md bg-[#FBF7F2] rounded-2xl border border-[#E6DDD3] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-white border-b border-[#E6DDD3] flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#5B1E3F] tabular-nums">
                  {reviewInquiry.referenceNumber}
                </p>
                <h2 className="font-display text-xl font-semibold text-[#1E191B]">
                  {reviewInquiry.targetName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReviewInquiry(null)}
                aria-label="Close modal"
                className="p-2 rounded-xl text-[#5D5358] hover:text-[#1E191B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="mgr-inq-note"
                  className="block text-xs font-medium text-[#1E191B] mb-1.5"
                >
                  Manager Confirmation Note
                </label>
                <textarea
                  id="mgr-inq-note"
                  rows={3}
                  value={inquiryNoteInput}
                  onChange={(e) => setInquiryNoteInput(e.target.value)}
                  placeholder="Add confirmation or provider match details for the customer..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6DDD3] rounded-xl"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleInquiryUpdate(reviewInquiry, 'Confirmed', inquiryNoteInput);
                    setReviewInquiry(null);
                  }}
                  className="flex-1 px-4 py-2.5 text-xs font-semibold text-white bg-[#2E6F40] hover:bg-[#235732] rounded-xl"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleInquiryUpdate(reviewInquiry, 'Done', inquiryNoteInput);
                    setReviewInquiry(null);
                  }}
                  className="flex-1 px-4 py-2.5 text-xs font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl"
                >
                  Mark Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit / Add Listing Modal */}
      {editingListing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingListing(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#FBF7F2] rounded-2xl border border-[#E6DDD3] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-white border-b border-[#E6DDD3] flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#1E191B]">
                {editingListing.id ? 'Edit Listing & Options' : 'Add New Listing'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingListing(null)}
                aria-label="Close listing modal"
                className="p-2 rounded-xl text-[#5D5358] hover:text-[#1E191B] hover:bg-[#F4EDE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveListing} className="p-6 overflow-y-auto space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#1E191B] mb-1">
                    Business / Venue Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingListing.name}
                    onChange={(e) =>
                      setEditingListing({ ...editingListing, name: e.target.value })
                    }
                    placeholder="e.g. Hanna Lake View Resort"
                    className="w-full px-3.5 py-2 bg-white border border-[#E6DDD3] rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1E191B] mb-1">
                    Category *
                  </label>
                  <select
                    value={editingListing.categorySlug}
                    onChange={(e) =>
                      setEditingListing({
                        ...editingListing,
                        categorySlug: e.target.value as ServiceCategorySlug,
                      })
                    }
                    className="w-full px-3.5 py-2 bg-white border border-[#E6DDD3] rounded-xl"
                  >
                    {serviceCategories.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1E191B] mb-1">
                  Contact Mobile
                </label>
                <input
                  type="tel"
                  value={editingListing.contactPhone}
                  onChange={(e) =>
                    setEditingListing({ ...editingListing, contactPhone: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-white border border-[#E6DDD3] rounded-xl tabular-nums"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#1E191B] mb-1">
                    Starting Price (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingListing.startingPricePkr}
                    onChange={(e) =>
                      setEditingListing({
                        ...editingListing,
                        startingPricePkr: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-[#E6DDD3] rounded-xl tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1E191B] mb-1">
                    Max Price (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingListing.maxPricePkr}
                    onChange={(e) =>
                      setEditingListing({
                        ...editingListing,
                        maxPricePkr: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-[#E6DDD3] rounded-xl tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1E191B] mb-1">
                    Price Unit Label
                  </label>
                  <input
                    type="text"
                    value={editingListing.priceUnitLabel}
                    onChange={(e) =>
                      setEditingListing({ ...editingListing, priceUnitLabel: e.target.value })
                    }
                    placeholder="per guest / per day / per event"
                    className="w-full px-3 py-2 bg-white border border-[#E6DDD3] rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1E191B] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingListing.description}
                  onChange={(e) =>
                    setEditingListing({ ...editingListing, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-white border border-[#E6DDD3] rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1E191B] mb-1">
                  Services Offered (comma-separated)
                </label>
                <input
                  type="text"
                  value={editingListing.servicesText}
                  onChange={(e) =>
                    setEditingListing({ ...editingListing, servicesText: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-white border border-[#E6DDD3] rounded-xl"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-[#1E191B] mb-1.5">
                  Supported Occasion Types
                </span>
                <div className="flex flex-wrap gap-2">
                  {OCCASION_CATEGORIES.map((occ) => {
                    const checked = editingListing.eventTypes.includes(occ.title);
                    return (
                      <button
                        key={occ.id}
                        type="button"
                        onClick={() => {
                          const next = checked
                            ? editingListing.eventTypes.filter((t) => t !== occ.title)
                            : [...editingListing.eventTypes, occ.title];
                          setEditingListing({ ...editingListing, eventTypes: next });
                        }}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          checked
                            ? 'bg-[#5B1E3F] text-white border-[#5B1E3F]'
                            : 'bg-white text-[#5D5358] border-[#E6DDD3]'
                        }`}
                      >
                        {occ.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <label className="flex items-center gap-2 p-3 rounded-xl bg-white border border-[#E6DDD3] cursor-pointer text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={editingListing.allowsOwnFood}
                    onChange={(e) =>
                      setEditingListing({ ...editingListing, allowsOwnFood: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#2E6F40]"
                  />
                  Own Food Welcome
                </label>

                <label className="flex items-center gap-2 p-3 rounded-xl bg-white border border-[#E6DDD3] cursor-pointer text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={editingListing.featured}
                    onChange={(e) =>
                      setEditingListing({ ...editingListing, featured: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#5B1E3F]"
                  />
                  Featured on Home
                </label>

                <label className="flex items-center gap-2 p-3 rounded-xl bg-white border border-[#E6DDD3] cursor-pointer text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={editingListing.isPaused}
                    onChange={(e) =>
                      setEditingListing({ ...editingListing, isPaused: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#B42318]"
                  />
                  Pause Listing
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E6DDD3]">
                <button
                  type="button"
                  onClick={() => setEditingListing(null)}
                  className="px-4 py-2 text-xs font-medium text-[#5D5358] hover:text-[#1E191B]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
                >
                  {editingListing.id ? 'Save Listing Changes' : 'Create Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Category Modal */}
      {editingCategory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingCategory(null)}
        >
          <div
            className="w-full max-w-md bg-[#FBF7F2] rounded-2xl border border-[#E6DDD3] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-white border-b border-[#E6DDD3] flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#1E191B]">
                Edit Category Options
              </h2>
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                aria-label="Close category modal"
                className="p-2 rounded-xl text-[#5D5358] hover:text-[#1E191B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="p-6 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-medium text-[#1E191B] mb-1">
                  Category Title *
                </label>
                <input
                  type="text"
                  required
                  value={editingCategory.name}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-white border border-[#E6DDD3] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1E191B] mb-1">
                  Short Tab Label *
                </label>
                <input
                  type="text"
                  required
                  value={editingCategory.shortName}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, shortName: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-white border border-[#E6DDD3] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1E191B] mb-1">
                  Category Description
                </label>
                <textarea
                  rows={3}
                  value={editingCategory.description}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-white border border-[#E6DDD3] rounded-xl"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="px-4 py-2 text-xs font-medium text-[#5D5358]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
